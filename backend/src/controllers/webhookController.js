import { pool } from '../config/db.js';
import { parseShopifyPayload } from '../utils/parseShopifyOrder.js';
import { evaluateRules } from '../services/ruleEngine.js';
import * as timelineService from '../services/timelineService.js';
import { generateKotPdf } from '../services/pdfGenerator.js';
import * as printService from '../services/printService.js';
import { emitToFrontend } from '../socket/socketRegistry.js';

const DEPTS = ['dm', 'confectionery', 'design'];

export async function shopifyOrderCreate(req, res, next) {
  try {
    const body = req.body;
    if (!body || !body.id) {
      return res.status(422).json({ success: false, message: 'Invalid payload' });
    }

    const parsed = parseShopifyPayload(body);
    const [existing] = await pool.execute(`SELECT order_id FROM orders WHERE order_id = ?`, [
      parsed.orderId,
    ]);
    if (existing.length) {
      return res.status(200).json({
        success: true,
        message: 'Order already exists',
        data: { order_id: parsed.shopifyNumericId, order_number: parsed.orderNumber },
      });
    }

    const rules = evaluateRules(parsed);

    await pool.execute(
      `INSERT INTO orders (
        order_id, order_number, customer_name, customer_email, customer_phone,
        delivery_date, delivery_time, specific_delivery_time, delivery_day, delivery_link,
        delivery_related, product_related, delivery_instructions, shipping_method,
        shipping_address, notes, reserved, is_ignored, is_cancelled, order_created_at, raw_payload
      ) VALUES (
        :orderId, :orderNumber, :customerName, :email, :phone,
        :deliveryDate, :deliveryTime, :specificDeliveryTime, :deliveryDay, :deliveryLink,
        :deliveryRelated, :productRelated, :deliveryInstructions, :shippingMethod,
        :shippingAddress, :notes, :reserved, FALSE, FALSE, :orderCreatedAt, :rawPayload
      )`,
      {
        orderId: parsed.orderId,
        orderNumber: parsed.orderNumber,
        customerName: parsed.customerName,
        email: parsed.email,
        phone: parsed.phone,
        deliveryDate: parsed.deliveryDate,
        deliveryTime: parsed.deliveryTime,
        specificDeliveryTime: parsed.specificDeliveryTime,
        deliveryDay: parsed.deliveryDay,
        deliveryLink: parsed.deliveryLink,
        deliveryRelated: parsed.deliveryRelated,
        productRelated: parsed.productRelated,
        deliveryInstructions: parsed.deliveryInstructions,
        shippingMethod: parsed.shippingMethod,
        shippingAddress: JSON.stringify(parsed.shippingAddress),
        notes: parsed.notes,
        reserved: parsed.reserved ? 1 : 0,
        orderCreatedAt: parsed.orderCreatedAt,
        rawPayload: JSON.stringify(body),
      },
    );

    for (const li of parsed.lineItems) {
      await pool.execute(
        `INSERT INTO order_line_items (
          order_id, shopify_line_item_id, title, variant_title, quantity, price, sku, product_id, variant_id, image_url, properties
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          parsed.orderId,
          li.shopifyLineItemId,
          li.title,
          li.variantTitle,
          li.quantity,
          li.price,
          li.sku,
          li.productId,
          li.variantId,
          li.imageUrl,
          JSON.stringify(li.properties || []),
        ],
      );
    }

    await pool.execute(
      `INSERT INTO order_department_status (order_id, dm_status, confectionery_status, design_status)
       VALUES (?, ?, ?, ?)`,
      [parsed.orderId, rules.dm, rules.confectionery, rules.design],
    );

    await timelineService.logEvent(
      parsed.orderId,
      'WEBHOOK_RECEIVED',
      null,
      null,
      'Shopify webhook orders/create received',
    );
    await timelineService.logEvent(
      parsed.orderId,
      'RULE_EVALUATED',
      null,
      null,
      rules.message,
    );

    const orderRow = await loadOrderRow(parsed.orderId);
    const lineRows = await loadLineRows(parsed.orderId);

    for (const d of DEPTS) {
      const st = rules[d];
      if (st === 'PENDING') {
        await generateKotPdf(orderRow, lineRows, d, 'standard');
        await timelineService.logEvent(
          parsed.orderId,
          'PDF_GENERATED',
          d,
          null,
          `PDF generated for ${d} department`,
        );
      }
    }

    if (rules.autoPrint) {
      for (const d of DEPTS) {
        const st = rules[d];
        if (st === 'PENDING') {
          await printService.dispatchDepartmentPrint({
            orderId: parsed.orderId,
            department: d,
            templateType: 'standard',
            manual: false,
          });
        }
      }
    }

    emitToFrontend('new_order', { order: { order_id: parsed.orderId, order_number: parsed.orderNumber } });

    return res.status(200).json({
      success: true,
      message: 'Order received and processing started',
      data: {
        order_id: Number(parsed.shopifyNumericId) || parsed.shopifyNumericId,
        order_number: parsed.orderNumber,
      },
    });
  } catch (e) {
    return next(e);
  }
}

async function loadOrderRow(orderId) {
  const [rows] = await pool.execute(`SELECT * FROM orders WHERE order_id = ?`, [orderId]);
  return rows[0];
}

async function loadLineRows(orderId) {
  const [rows] = await pool.execute(`SELECT * FROM order_line_items WHERE order_id = ?`, [orderId]);
  return rows;
}

export async function shopifyOrderCancelled(req, res, next) {
  try {
    const body = req.body;
    if (!body || !body.id) {
      return res.status(422).json({ success: false, message: 'Invalid payload' });
    }
    const parsed = parseShopifyPayload(body);
    const [rows] = await pool.execute(`SELECT order_id FROM orders WHERE order_id = ?`, [parsed.orderId]);
    if (!rows.length) {
      return res.status(200).json({
        success: true,
        message: 'Order cancellation processed',
        data: { order_id: body.id, cancelled_jobs: 0 },
      });
    }

    const [jobRows] = await pool.execute(
      `SELECT COUNT(*) AS c FROM print_jobs WHERE order_id = ? AND status IN ('QUEUED','IN-PROGRESS')`,
      [parsed.orderId],
    );
    const cancelledCount = jobRows[0]?.c || 0;

    await printService.cancelJobsForOrder(parsed.orderId);

    await pool.execute(`UPDATE orders SET is_cancelled = TRUE WHERE order_id = ?`, [parsed.orderId]);

    await timelineService.logEvent(
      parsed.orderId,
      'ORDER_CANCELLED',
      null,
      null,
      'Order cancelled via Shopify',
    );

    emitToFrontend('order_cancelled', { order_id: parsed.orderId });

    return res.status(200).json({
      success: true,
      message: 'Order cancellation processed',
      data: {
        order_id: body.id,
        cancelled_jobs: Number(cancelledCount) || 0,
      },
    });
  } catch (e) {
    return next(e);
  }
}

import { query } from '../config/db.js';
import { parseShopifyOrder, normalizeLineItemForDb } from '../utils/shopifyParser.js';
import { evaluateRules } from '../services/ruleEngine.js';
import { logTimeline } from '../services/timelineService.js';
import { runAutoPrintPipeline, cancelJobsForOrder } from '../services/printService.js';
import { emitToFrontend } from '../socket/socketBridge.js';
import { findOrderByOrderId, getDepartmentStatuses } from '../services/orderQueries.js';

async function buildNewOrderSocketPayload(orderId) {
  const order = await findOrderByOrderId(orderId);
  const ods = await getDepartmentStatuses(orderId);
  if (!order || !ods) return { order_id: orderId };
  return {
    order: {
      id: order.id,
      order_id: order.order_id,
      order_number: order.order_number,
      customer_name: order.customer_name,
      order_created_at: new Date(order.order_created_at).toISOString(),
      delivery_date: order.delivery_date,
      delivery_time: order.delivery_time,
      specific_delivery_time: order.specific_delivery_time,
      delivery_slot: order.delivery_time || order.specific_delivery_time,
      reserved: !!order.reserved,
      is_ignored: !!order.is_ignored,
      dm_status: ods.dm_status,
      confectionery_status: ods.confectionery_status,
      design_status: ods.design_status,
    },
  };
}

export async function orderCreate(req, res, next) {
  try {
    const payload = req.body;
    if (!payload?.id) {
      return res.status(422).json({ success: false, message: 'Invalid payload: missing id' });
    }

    const parsed = parseShopifyOrder(payload);
    const existing = await query(`SELECT order_id FROM orders WHERE order_id = :orderId LIMIT 1`, {
      orderId: parsed.orderId,
    });
    if (existing.length) {
      return res.status(200).json({
        success: true,
        message: 'Order already exists',
        data: { order_id: payload.id, order_number: parsed.orderNumber },
      });
    }

    const rules = evaluateRules(parsed);

    await query(
      `INSERT INTO orders (
        order_id, order_number, customer_name, customer_email, customer_phone,
        delivery_date, delivery_time, specific_delivery_time, delivery_day, delivery_link,
        delivery_related, product_related, delivery_instructions, shipping_method,
        shipping_address, notes, reserved, is_ignored, is_cancelled, order_created_at, raw_payload
      ) VALUES (
        :orderId, :orderNumber, :customerName, :customerEmail, :customerPhone,
        :deliveryDate, :deliveryTime, :specificDeliveryTime, :deliveryDay, :deliveryLink,
        :deliveryRelated, :productRelated, :deliveryInstructions, :shippingMethod,
        :shippingAddress, :notes, :reserved, FALSE, FALSE, :orderCreatedAt, :rawPayload
      )`,
      {
        orderId: parsed.orderId,
        orderNumber: parsed.orderNumber,
        customerName: parsed.customerName,
        customerEmail: parsed.customerEmail,
        customerPhone: parsed.customerPhone,
        deliveryDate: parsed.deliveryDate,
        deliveryTime: parsed.deliveryTime,
        specificDeliveryTime: parsed.specificDeliveryTime,
        deliveryDay: parsed.deliveryDay,
        deliveryLink: parsed.deliveryLink,
        deliveryRelated: parsed.deliveryRelated || null,
        productRelated: parsed.productRelated || null,
        deliveryInstructions: parsed.deliveryInstructions || null,
        shippingMethod: parsed.shippingMethod,
        shippingAddress: JSON.stringify(parsed.shippingAddress),
        notes: parsed.notes,
        reserved: parsed.reserved ? 1 : 0,
        orderCreatedAt: parsed.orderCreatedAt,
        rawPayload: JSON.stringify(payload),
      },
    );

    for (const li of parsed.lineItems) {
      const n = normalizeLineItemForDb(li);
      await query(
        `INSERT INTO order_line_items (
          order_id, shopify_line_item_id, title, variant_title, quantity, price, sku, product_id, variant_id, image_url, properties
        ) VALUES (
          :orderId, :shopifyLineItemId, :title, :variantTitle, :quantity, :price, :sku, :productId, :variantId, :imageUrl, :properties
        )`,
        {
          orderId: parsed.orderId,
          shopifyLineItemId: n.shopify_line_item_id,
          title: n.title,
          variantTitle: n.variant_title,
          quantity: n.quantity,
          price: n.price,
          sku: n.sku,
          productId: n.product_id,
          variantId: n.variant_id,
          imageUrl: n.image_url,
          properties: n.properties ? JSON.stringify(n.properties) : null,
        },
      );
    }

    const d = rules.departments;
    await query(
      `INSERT INTO order_department_status (order_id, dm_status, confectionery_status, design_status)
       VALUES (:orderId, :dm, :conf, :design)`,
      {
        orderId: parsed.orderId,
        dm: d.dm,
        conf: d.confectionery,
        design: d.design,
      },
    );

    await logTimeline(parsed.orderId, 'WEBHOOK_RECEIVED', 'Shopify webhook orders/create received', null, null);
    await logTimeline(parsed.orderId, 'RULE_EVALUATED', rules.message, null, null);

    res.status(200).json({
      success: true,
      message: 'Order received and processing started',
      data: { order_id: payload.id, order_number: parsed.orderNumber },
    });

    setImmediate(async () => {
      try {
        const p = await buildNewOrderSocketPayload(parsed.orderId);
        emitToFrontend('new_order', p);
        if (rules.isAutoPrint) {
          await runAutoPrintPipeline(parsed.orderId);
        }
      } catch (e) {
        console.error('Post-create hooks', e);
      }
    });
  } catch (e) {
    next(e);
  }
}

export async function orderCancelled(req, res, next) {
  try {
    const payload = req.body;
    if (!payload?.id) {
      return res.status(422).json({ success: false, message: 'Invalid payload' });
    }
    const orderId = `shopify_${payload.id}`;
    const rows = await query(`SELECT order_id FROM orders WHERE order_id = :orderId LIMIT 1`, { orderId });
    if (!rows.length) {
      return res.status(200).json({
        success: true,
        message: 'Order cancellation processed',
        data: { order_id: payload.id, cancelled_jobs: 0 },
      });
    }

    const before = await query(
      `SELECT COUNT(*) AS c FROM print_jobs WHERE order_id = :orderId AND status IN ('QUEUED','IN-PROGRESS')`,
      { orderId },
    );
    const cancelledCount = Number(before[0]?.c || 0);

    await cancelJobsForOrder(orderId);
    await query(`UPDATE orders SET is_cancelled = TRUE WHERE order_id = :orderId`, { orderId });
    await logTimeline(orderId, 'ORDER_CANCELLED', 'Order cancelled via Shopify webhook', null, null);

    emitToFrontend('order_cancelled', { order_id: orderId });

    res.status(200).json({
      success: true,
      message: 'Order cancellation processed',
      data: { order_id: payload.id, cancelled_jobs: cancelledCount },
    });
  } catch (e) {
    next(e);
  }
}

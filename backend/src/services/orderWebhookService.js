const { pool } = require('../config/db');
const { evaluateRules, DEPTS } = require('./ruleEngine');
const {
  pickDeliveryFields,
  buildShippingAddress,
  extractShippingMethod,
} = require('./orderParser');
const { logEvent } = require('./timelineService');
const { runPrintFlow } = require('./printService');

function shopifyOrderId(payload) {
  return `shopify_${payload.id}`;
}

function mapCustomerName(payload) {
  const c = payload.customer || {};
  const sa = payload.shipping_address || {};
  const name = [c.first_name, c.last_name].filter(Boolean).join(' ').trim();
  if (name) return name;
  return [sa.first_name, sa.last_name].filter(Boolean).join(' ').trim() || 'Unknown';
}

async function insertOrder(payload) {
  const orderId = shopifyOrderId(payload);
  const delivery = pickDeliveryFields(payload);
  const shipping = buildShippingAddress(payload.shipping_address);
  const shippingMethod = extractShippingMethod(payload);
  const created = payload.created_at ? new Date(payload.created_at) : new Date();

  await pool.execute(
    `INSERT INTO orders (
      order_id, order_number, customer_name, customer_email, customer_phone,
      delivery_date, delivery_time, specific_delivery_time, delivery_day, delivery_link,
      delivery_related, product_related, delivery_instructions,
      shipping_method, shipping_address, notes, reserved, is_ignored, is_cancelled,
      order_created_at, raw_payload
    ) VALUES (
      :orderId, :orderNumber, :customerName, :email, :phone,
      :deliveryDate, :deliveryTime, :specificDeliveryTime, :deliveryDay, :deliveryLink,
      :deliveryRelated, :productRelated, :deliveryInstructions,
      :shippingMethod, :shippingAddress, :notes, :reserved, FALSE, FALSE,
      :orderCreatedAt, :rawPayload
    )`,
    {
      orderId,
      orderNumber: payload.name || `#${payload.order_number || payload.number}`,
      customerName: mapCustomerName(payload),
      email: (payload.customer && payload.customer.email) || payload.email || null,
      phone: (payload.customer && payload.customer.phone) || null,
      deliveryDate: delivery.delivery_date || null,
      deliveryTime: delivery.delivery_time || null,
      specificDeliveryTime: delivery.specific_delivery_time || null,
      deliveryDay: delivery.delivery_day || null,
      deliveryLink: delivery.delivery_link || null,
      deliveryRelated: delivery.delivery_related || null,
      productRelated: delivery.product_related || null,
      deliveryInstructions: delivery.delivery_instructions || null,
      shippingMethod: shippingMethod,
      shippingAddress: JSON.stringify(shipping),
      notes: payload.note || null,
      reserved: false,
      orderCreatedAt: created,
      rawPayload: JSON.stringify(payload),
    }
  );

  const items = payload.line_items || [];
  for (const li of items) {
    const img =
      li.image && li.image.src
        ? li.image.src
        : li.variant_image && li.variant_image.src
          ? li.variant_image.src
          : null;
    await pool.execute(
      `INSERT INTO order_line_items (
        order_id, shopify_line_item_id, title, variant_title, quantity, price, sku,
        product_id, variant_id, image_url, properties
      ) VALUES (
        :orderId, :lineItemId, :title, :variantTitle, :qty, :price, :sku,
        :productId, :variantId, :imageUrl, :properties
      )`,
      {
        orderId,
        lineItemId: li.id != null ? String(li.id) : null,
        title: li.title || '',
        variantTitle: li.variant_title || null,
        qty: li.quantity || 1,
        price: parseFloat(li.price) || 0,
        sku: li.sku || null,
        productId: li.product_id != null ? String(li.product_id) : null,
        variantId: li.variant_id != null ? String(li.variant_id) : null,
        imageUrl: img,
        properties: li.properties ? JSON.stringify(li.properties) : null,
      }
    );
  }

  return orderId;
}

async function insertDepartmentStatus(orderId, statuses) {
  await pool.execute(
    `INSERT INTO order_department_status (order_id, dm_status, confectionery_status, design_status)
     VALUES (:orderId, :dm, :confectionery, :design)`,
    {
      orderId,
      dm: statuses.dm,
      confectionery: statuses.confectionery,
      design: statuses.design,
    }
  );
}

async function processNewOrder(app, payload) {
  const orderId = shopifyOrderId(payload);

  const [existing] = await pool.execute('SELECT id FROM orders WHERE order_id = :orderId LIMIT 1', {
    orderId,
  });
  if (existing.length) {
    return { duplicate: true, orderId };
  }

  await insertOrder(payload);
  const { statuses, ruleName, autoPrint } = evaluateRules(payload);
  await insertDepartmentStatus(orderId, statuses);

  await logEvent(orderId, 'WEBHOOK_RECEIVED', null, null, 'Shopify webhook orders/create received');
  await logEvent(
    orderId,
    'RULE_EVALUATED',
    null,
    null,
    ruleName === 'default' ? 'Default rule: all departments required' : `Rule: ${ruleName}`
  );

  const io = app.get('ioFrontend');
  if (io) {
    io.emit('new_order', {
      order: {
        order_id: orderId,
        order_number: payload.name || String(payload.order_number),
      },
    });
  }

  if (autoPrint) {
    for (const dept of DEPTS) {
      if (statuses[dept] === 'NA') continue;
      try {
        await runPrintFlow(app, {
          orderId,
          department: dept,
          templateType: 'standard',
          manual: false,
        });
      } catch (e) {
        if (e.status && e.status !== 500) {
          /* validation-style failure already logged */
        } else {
          console.error('Auto print failed', dept, e);
        }
      }
    }
  }

  return { duplicate: false, orderId };
}

module.exports = {
  shopifyOrderId,
  processNewOrder,
};

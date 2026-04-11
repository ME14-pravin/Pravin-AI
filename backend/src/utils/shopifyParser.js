function pickFromProps(list, name) {
  if (!Array.isArray(list)) return null;
  const n = name.toLowerCase();
  for (const p of list) {
    if (String(p?.name || '').toLowerCase() === n) return p?.value ?? null;
  }
  return null;
}

function mergeProps(lineItems, noteAttributes) {
  const fromLines = [];
  for (const li of lineItems || []) {
    const props = li?.properties;
    if (Array.isArray(props)) fromLines.push(...props);
  }
  const merged = {};
  const apply = (arr) => {
    for (const p of arr || []) {
      const key = String(p?.name || '').trim();
      if (!key) continue;
      const val = p?.value;
      if (val != null && String(val).trim() !== '') merged[key] = String(val);
    }
  };
  apply(fromLines);
  apply(noteAttributes);
  return merged;
}

export function parseShopifyOrder(payload) {
  const shopifyNumericId = payload.id;
  const orderId = `shopify_${shopifyNumericId}`;
  const orderNumber = payload.name || (payload.order_number != null ? `#${payload.order_number}` : `#${payload.number ?? ''}`);

  const customer = payload.customer || {};
  const first = customer.first_name || '';
  const last = customer.last_name || '';
  const customerName = `${first} ${last}`.trim() || 'Customer';

  const shipping = payload.shipping_address || {};
  const shippingAddress = {
    name: `${shipping.first_name || ''} ${shipping.last_name || ''}`.trim(),
    address1: shipping.address1 || '',
    address2: shipping.address2 || '',
    city: shipping.city || '',
    province: shipping.province || shipping.province_code || '',
    zip: shipping.zip || '',
    country: shipping.country || '',
  };

  const lineItems = Array.isArray(payload.line_items) ? payload.line_items : [];
  const noteAttributes = Array.isArray(payload.note_attributes) ? payload.note_attributes : [];
  const merged = mergeProps(lineItems, noteAttributes);

  const deliveryDateStr =
    merged['Delivery Date'] ||
    pickFromProps(noteAttributes, 'Delivery Date') ||
    pickFromProps(lineItems[0]?.properties, 'Delivery Date');

  let deliveryDate = null;
  if (deliveryDateStr) {
    const parts = String(deliveryDateStr).split(/[./-]/);
    if (parts.length === 3) {
      const d = parts[0].length === 4 ? new Date(`${parts[0]}-${parts[1]}-${parts[2]}`) : new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
      if (!Number.isNaN(d.getTime())) deliveryDate = d.toISOString().slice(0, 10);
    }
  }

  const deliveryTime =
    merged['Delivery Time'] ||
    pickFromProps(noteAttributes, 'Delivery Time') ||
    pickFromProps(lineItems[0]?.properties, 'Delivery Time') ||
    null;

  const specificDeliveryTime =
    merged['Specific Delivery Time'] ||
    pickFromProps(noteAttributes, 'Specific Delivery Time') ||
    pickFromProps(lineItems[0]?.properties, 'Specific Delivery Time') ||
    null;

  const deliveryDay =
    merged['Delivery Day'] ||
    pickFromProps(noteAttributes, 'Delivery Day') ||
    pickFromProps(lineItems[0]?.properties, 'Delivery Day') ||
    null;

  const deliveryLink =
    merged['Delivery Link'] ||
    pickFromProps(noteAttributes, 'Delivery Link') ||
    pickFromProps(lineItems[0]?.properties, 'Delivery Link') ||
    null;

  const shippingMethod = (payload.shipping_lines?.[0]?.title || '').trim() || null;
  const tagsLower = String(payload.tags || '').toLowerCase();
  const tags = String(payload.tags || '');

  const note = payload.note != null ? String(payload.note) : '';
  const reserved =
    /reserved/i.test(note) ||
    /reserved/i.test(tags) ||
    noteAttributes.some((n) => String(n?.name || '').toLowerCase().includes('reserved') && /yes|true/i.test(String(n?.value)));

  const createdAt = payload.created_at ? new Date(payload.created_at) : new Date();
  if (Number.isNaN(createdAt.getTime())) createdAt.setTime(Date.now());

  return {
    orderId,
    shopifyNumericId,
    orderNumber,
    customerName,
    customerEmail: customer.email || null,
    customerPhone: customer.phone || shipping.phone || null,
    deliveryDate,
    deliveryTime,
    specificDeliveryTime,
    deliveryDay,
    deliveryLink,
    deliveryRelated: merged['Delivery Related'] || '',
    productRelated: merged['Product Related'] || '',
    deliveryInstructions: merged['Delivery instructions'] || merged['Delivery Instructions'] || '',
    shippingMethod,
    shippingAddress,
    notes: note || 'No notes from customer',
    reserved,
    tags,
    tagsLower,
    sourceName: String(payload.source_name || '').toLowerCase(),
    lineItems,
    noteAttributes,
    orderCreatedAt: createdAt,
    rawPayload: payload,
  };
}

export function normalizeLineItemForDb(li) {
  return {
    shopify_line_item_id: li.id != null ? String(li.id) : null,
    title: li.title || 'Item',
    variant_title: li.variant_title || null,
    quantity: Number(li.quantity) || 1,
    price: Number(li.price) || 0,
    sku: li.sku || null,
    product_id: li.product_id != null ? String(li.product_id) : null,
    variant_id: li.variant_id != null ? String(li.variant_id) : null,
    image_url: li.image?.src || li.variant_image?.src || null,
    properties: li.properties || null,
  };
}

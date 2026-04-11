function pickProperty(props, name) {
  if (!Array.isArray(props)) return null;
  const found = props.find((p) => p && p.name === name);
  return found && found.value != null ? String(found.value).trim() : null;
}

function mergeProps(lineItems, noteAttributes) {
  const fromLines = [];
  for (const li of lineItems || []) {
    const props = li.properties || [];
    for (const p of props) {
      if (p && p.name) fromLines.push({ name: p.name, value: p.value });
    }
  }
  const map = new Map();
  for (const na of noteAttributes || []) {
    if (na && na.name) map.set(na.name, na.value);
  }
  for (const p of fromLines) {
    if (!map.has(p.name)) map.set(p.name, p.value);
  }
  return {
    deliveryDate: map.get('Delivery Date') || pickProperty(fromLines, 'Delivery Date'),
    deliveryDay: map.get('Delivery Day') || pickProperty(fromLines, 'Delivery Day'),
    deliveryTime: map.get('Delivery Time') || pickProperty(fromLines, 'Delivery Time'),
    specificDeliveryTime:
      map.get('Specific Delivery Time') || pickProperty(fromLines, 'Specific Delivery Time'),
    deliveryLink: map.get('Delivery Link') || pickProperty(fromLines, 'Delivery Link'),
  };
}

function parseDateFlexible(s) {
  if (!s) return null;
  const trimmed = String(s).trim();
  const m = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) {
    const d = Number(m[1]);
    const mo = Number(m[2]);
    const y = Number(m[3]);
    return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }
  const iso = Date.parse(trimmed);
  if (!Number.isNaN(iso)) {
    const dt = new Date(iso);
    return dt.toISOString().slice(0, 10);
  }
  return null;
}

export function parseShopifyPayload(body) {
  const id = body.id;
  const orderId = `shopify_${id}`;
  const orderNumber = body.name || (body.order_number != null ? `#${body.order_number}` : `#${id}`);
  const customer = body.customer || {};
  const first = customer.first_name || '';
  const last = customer.last_name || '';
  const customerName = `${first} ${last}`.trim() || customer.email || 'Unknown';
  const shipping = body.shipping_address || {};
  const shippingName = `${shipping.first_name || ''} ${shipping.last_name || ''}`.trim();

  const lineItems = body.line_items || [];
  const noteAttributes = body.note_attributes || [];
  const merged = mergeProps(lineItems, noteAttributes);

  const shippingMethod =
    Array.isArray(body.shipping_lines) && body.shipping_lines[0]
      ? body.shipping_lines[0].title || null
      : null;

  const tags = String(body.tags || '').toLowerCase();
  const sourceName = String(body.source_name || '').toLowerCase();

  return {
    orderId,
    shopifyNumericId: String(id),
    orderNumber,
    customerName,
    email: customer.email || null,
    phone: customer.phone || null,
    deliveryDate: parseDateFlexible(merged.deliveryDate),
    deliveryTime: merged.deliveryTime || null,
    specificDeliveryTime: merged.specificDeliveryTime || null,
    deliveryDay: merged.deliveryDay || null,
    deliveryLink: merged.deliveryLink || null,
    deliveryRelated: null,
    productRelated: null,
    deliveryInstructions: null,
    shippingMethod,
    shippingAddress: {
      name: shippingName || customerName,
      address1: shipping.address1 || '',
      address2: shipping.address2 || '',
      city: shipping.city || '',
      province: shipping.province || '',
      zip: shipping.zip || '',
      country: shipping.country || '',
    },
    notes: body.note || null,
    reserved: false,
    orderCreatedAt: body.created_at ? new Date(body.created_at) : new Date(),
    tags,
    sourceName,
    lineItems: lineItems.map((li) => ({
      shopifyLineItemId: li.id != null ? String(li.id) : null,
      title: li.title || '',
      variantTitle: li.variant_title || null,
      quantity: Number(li.quantity) || 1,
      price: li.price != null ? String(li.price) : '0.00',
      sku: li.sku || null,
      productId: li.product_id != null ? String(li.product_id) : null,
      variantId: li.variant_id != null ? String(li.variant_id) : null,
      imageUrl: li.image_url || (li.variant && li.variant.image_url) || null,
      properties: li.properties || [],
    })),
    rawPayload: body,
  };
}

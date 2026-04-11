function parseNoteAttributes(payload) {
  const attrs = payload.note_attributes || [];
  const map = {};
  for (const a of attrs) {
    if (a && a.name) map[a.name.toLowerCase()] = a.value;
  }
  return map;
}

function mergeLineItemProperties(lineItems) {
  const merged = {};
  for (const li of lineItems || []) {
    const props = li.properties || [];
    for (const p of props) {
      if (p && p.name && merged[p.name] == null) merged[p.name] = p.value;
    }
  }
  return merged;
}

function pickDeliveryFields(payload) {
  const noteMap = parseNoteAttributes(payload);
  const liMap = mergeLineItemProperties(payload.line_items);
  const get = (key) => {
    const k = key.toLowerCase();
    return (
      noteMap[k] ||
      liMap[key] ||
      liMap[k] ||
      noteMap[key] ||
      null
    );
  };

  let deliveryDate = get('Delivery Date');
  if (deliveryDate && typeof deliveryDate === 'string') {
    const m = deliveryDate.match(/(\d{2})\/(\d{2})\/(\d{4})/);
    if (m) {
      deliveryDate = `${m[3]}-${m[2]}-${m[1]}`;
    }
  }

  return {
    delivery_date: deliveryDate || null,
    delivery_time: get('Delivery Time') || null,
    specific_delivery_time: get('Specific Delivery Time') || null,
    delivery_day: get('Delivery Day') || null,
    delivery_link: get('Delivery Link') || null,
    delivery_related: get('Delivery Related') || null,
    product_related: get('Product Related') || null,
    delivery_instructions: get('Delivery instructions') || get('Delivery Instructions') || null,
  };
}

function buildShippingAddress(addr) {
  if (!addr) return null;
  return {
    name: [addr.first_name, addr.last_name].filter(Boolean).join(' ').trim() || '',
    address1: addr.address1 || '',
    address2: addr.address2 || '',
    city: addr.city || '',
    province: addr.province || addr.province_code || '',
    zip: addr.zip || '',
    country: addr.country || '',
  };
}

function extractShippingMethod(payload) {
  const lines = payload.shipping_lines || [];
  if (lines.length && lines[0].title) return lines[0].title;
  return null;
}

module.exports = {
  parseNoteAttributes,
  pickDeliveryFields,
  buildShippingAddress,
  extractShippingMethod,
};

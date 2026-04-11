const { pickDeliveryFields, extractShippingMethod } = require('./orderParser');

const DEPTS = ['dm', 'confectionery', 'design'];

function normalizeTags(payload) {
  const t = payload.tags;
  if (!t || typeof t !== 'string') return [];
  return t.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
}

function lineItemTexts(payload) {
  const items = payload.line_items || [];
  const texts = [];
  for (const li of items) {
    if (li.title) texts.push(li.title.toLowerCase());
    if (li.variant_title) texts.push(li.variant_title.toLowerCase());
  }
  return texts;
}

function hasDesignerCake(payload) {
  const tagStr = (payload.tags || '').toLowerCase();
  const texts = lineItemTexts(payload);
  return tagStr.includes('designer cake') || texts.some((t) => t.includes('designer cake'));
}

function hasCustomizationCharge(payload) {
  const tagStr = (payload.tags || '').toLowerCase();
  const texts = lineItemTexts(payload);
  return tagStr.includes('customization') || texts.some((t) => t.includes('customization'));
}

function isSuperExtendedDelivery(payload) {
  const sm = (extractShippingMethod(payload) || '').toLowerCase();
  return sm.includes('super extended');
}

function isDraftOrder(payload) {
  const tags = normalizeTags(payload);
  const src = (payload.source_name || '').toLowerCase();
  return tags.includes('draft') || src === 'draft';
}

function isDeliveryMissing(delivery) {
  return !delivery.delivery_date || String(delivery.delivery_date).trim() === '' ||
    !delivery.delivery_time || String(delivery.delivery_time).trim() === '';
}

function emptyStatuses(value) {
  const o = {};
  for (const d of DEPTS) o[d] = value;
  return o;
}

/**
 * @returns {{ statuses: Record<string,string>, ruleName: string, autoPrint: boolean }}
 */
function evaluateRules(payload) {
  const delivery = pickDeliveryFields(payload);

  if (isSuperExtendedDelivery(payload)) {
    return { statuses: emptyStatuses('PENDING'), ruleName: 'super_extended_delivery', autoPrint: false };
  }

  if (hasCustomizationCharge(payload)) {
    return { statuses: emptyStatuses('PENDING'), ruleName: 'customization_charges', autoPrint: false };
  }

  if (isDeliveryMissing(delivery)) {
    return { statuses: emptyStatuses('PENDING'), ruleName: 'missing_delivery_info', autoPrint: false };
  }

  if (isDraftOrder(payload)) {
    return { statuses: emptyStatuses('PENDING'), ruleName: 'draft_order', autoPrint: false };
  }

  if (hasDesignerCake(payload)) {
    return {
      statuses: { dm: 'PENDING', confectionery: 'PENDING', design: 'NA' },
      ruleName: 'designer_cake',
      autoPrint: false,
    };
  }

  return {
    statuses: emptyStatuses('PENDING'),
    ruleName: 'default',
    autoPrint: true,
  };
}

module.exports = { evaluateRules, DEPTS };

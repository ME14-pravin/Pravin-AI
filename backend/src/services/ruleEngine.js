function evaluateRules(orderData, lineItems) {
  const result = {
    dm: 'PENDING',
    confectionery: 'PENDING',
    design: 'PENDING',
    autoprint: true,
    rule: 'default'
  };

  const shippingMethod = (orderData.shipping_method || '').toLowerCase();
  if (shippingMethod.includes('super extended')) {
    result.autoprint = false;
    result.rule = 'super_extended_delivery';
    return result;
  }

  const hasCustomization = lineItems.some(item => {
    const title = (item.title || '').toLowerCase();
    const tags = (orderData.tags || '').toLowerCase();
    return title.includes('customization') || tags.includes('customization');
  });
  
  if (hasCustomization) {
    result.autoprint = false;
    result.rule = 'additional_customization';
    return result;
  }

  if (!orderData.delivery_date || !orderData.delivery_time) {
    result.autoprint = false;
    result.rule = 'missing_delivery_info';
    return result;
  }

  const tags = (orderData.tags || '').toLowerCase();
  const sourceName = (orderData.source_name || '').toLowerCase();
  if (tags.includes('draft') || sourceName === 'draft') {
    result.autoprint = false;
    result.rule = 'draft_order';
    return result;
  }

  const isDesignerCake = lineItems.some(item => {
    const title = (item.title || '').toLowerCase();
    return title.includes('designer cake') || title.includes('designer-cake');
  });
  
  if (isDesignerCake) {
    result.design = 'NA';
    result.rule = 'designer_cake';
    return result;
  }

  return result;
}

function getRuleDescription(rule) {
  const descriptions = {
    'super_extended_delivery': 'Super extended delivery: all departments require manual print',
    'additional_customization': 'Additional customization charges: all departments require manual print',
    'missing_delivery_info': 'Missing delivery info: all departments require manual print',
    'draft_order': 'Draft order: all departments require manual print',
    'designer_cake': 'Designer cake: DM and Confectionery only, Design not applicable',
    'default': 'Default rule: all departments required'
  };
  return descriptions[rule] || 'Unknown rule';
}

module.exports = {
  evaluateRules,
  getRuleDescription
};

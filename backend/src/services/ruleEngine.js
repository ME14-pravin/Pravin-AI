const DEPT = ['dm', 'confectionery', 'design'];

function allPending() {
  return { dm: 'PENDING', confectionery: 'PENDING', design: 'PENDING' };
}

export function evaluateRules(parsed) {
  const shipping = (parsed.shippingMethod || '').toLowerCase();
  if (shipping.includes('super extended')) {
    return {
      ...allPending(),
      autoPrint: false,
      message: 'Super Extended Delivery: manual print required',
    };
  }

  const orderTags = (parsed.tags || '').toLowerCase();
  const lineTitles = (parsed.lineItems || []).map((l) => (l.title || '').toLowerCase());
  const hasCustomization =
    orderTags.includes('customization') ||
    lineTitles.some((t) => t.includes('customization'));
  if (hasCustomization) {
    return {
      ...allPending(),
      autoPrint: false,
      message: 'Additional customization: manual print required',
    };
  }

  const missingDelivery =
    !parsed.deliveryDate ||
    String(parsed.deliveryDate).trim() === '' ||
    !parsed.deliveryTime ||
    String(parsed.deliveryTime).trim() === '';
  if (missingDelivery) {
    return {
      ...allPending(),
      autoPrint: false,
      message: 'Missing delivery info: manual print required',
    };
  }

  if (orderTags.includes('draft') || parsed.sourceName === 'draft') {
    return {
      ...allPending(),
      autoPrint: false,
      message: 'Draft order: manual print required',
    };
  }

  const designerCake =
    orderTags.includes('designer cake') ||
    lineTitles.some((t) => t.includes('designer cake'));
  if (designerCake) {
    return {
      dm: 'PENDING',
      confectionery: 'PENDING',
      design: 'NA',
      autoPrint: false,
      message: 'Designer Cake: DM and Confectionery only',
    };
  }

  return {
    ...allPending(),
    autoPrint: true,
    message: 'Default rule: auto-print enabled',
  };
}

export function departmentKeyList() {
  return DEPT;
}

const DEPTS = ['dm', 'confectionery', 'design'];

function emptyDelivery(parsed) {
  const missingDate = !parsed.deliveryDate;
  const missingTime = !parsed.deliveryTime || String(parsed.deliveryTime).trim() === '';
  return missingDate || missingTime;
}

function hasDesignerCake(parsed) {
  if (/designer cake/i.test(parsed.tags)) return true;
  for (const li of parsed.lineItems || []) {
    const t = String(li.title || '').toLowerCase();
    const tags = String(parsed.tags || '').toLowerCase();
    if (t.includes('designer cake')) return true;
    if (tags.includes('designer cake')) return true;
  }
  return false;
}

function hasCustomizationCharge(parsed) {
  const tagHit = /customization/i.test(parsed.tagsLower);
  if (tagHit) return true;
  for (const li of parsed.lineItems || []) {
    if (/customization/i.test(String(li.title || ''))) return true;
  }
  return false;
}

function isSuperExtended(parsed) {
  const sm = String(parsed.shippingMethod || '').toLowerCase();
  return sm.includes('super extended');
}

function isDraft(parsed) {
  if (/\bdraft\b/i.test(parsed.tags)) return true;
  if (parsed.sourceName.includes('draft')) return true;
  return false;
}

/**
 * @returns {{ departments: Record<string, string>, isAutoPrint: boolean, message: string }}
 */
export function evaluateRules(parsed) {
  if (isSuperExtended(parsed)) {
    return {
      departments: { dm: 'PENDING', confectionery: 'PENDING', design: 'PENDING' },
      isAutoPrint: false,
      message: 'Super Extended Delivery: manual print required for all departments',
    };
  }
  if (hasCustomizationCharge(parsed)) {
    return {
      departments: { dm: 'PENDING', confectionery: 'PENDING', design: 'PENDING' },
      isAutoPrint: false,
      message: 'Additional Customization Charges detected: manual print required',
    };
  }
  if (emptyDelivery(parsed)) {
    return {
      departments: { dm: 'PENDING', confectionery: 'PENDING', design: 'PENDING' },
      isAutoPrint: false,
      message: 'Missing delivery date or time: manual print required',
    };
  }
  if (isDraft(parsed)) {
    return {
      departments: { dm: 'PENDING', confectionery: 'PENDING', design: 'PENDING' },
      isAutoPrint: false,
      message: 'Draft order: manual print required',
    };
  }
  if (hasDesignerCake(parsed)) {
    return {
      departments: { dm: 'PENDING', confectionery: 'PENDING', design: 'NA' },
      isAutoPrint: false,
      message: 'Designer Cake: DM and Confectionery pending; Design not applicable',
    };
  }

  return {
    departments: { dm: 'PENDING', confectionery: 'PENDING', design: 'PENDING' },
    isAutoPrint: true,
    message: 'Default rule: all departments auto-print',
  };
}

export { DEPTS };

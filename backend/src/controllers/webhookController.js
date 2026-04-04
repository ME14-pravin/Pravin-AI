const Order = require('../models/Order');
const OrderLineItem = require('../models/OrderLineItem');
const OrderDepartmentStatus = require('../models/OrderDepartmentStatus');
const { evaluateRules, getRuleDescription } = require('../services/ruleEngine');
const timelineService = require('../services/timelineService');
const printService = require('../services/printService');

function parseDeliveryDate(dateStr) {
  if (!dateStr) return null;
  
  const ddmmyyyy = dateStr.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (ddmmyyyy) {
    return `${ddmmyyyy[3]}-${ddmmyyyy[2]}-${ddmmyyyy[1]}`;
  }
  
  const isoDate = new Date(dateStr);
  if (!isNaN(isoDate.getTime())) {
    return isoDate.toISOString().split('T')[0];
  }
  
  return null;
}

function extractDeliveryInfo(payload) {
  const noteAttributes = payload.note_attributes || [];
  const lineItems = payload.line_items || [];
  
  let deliveryDate = null;
  let deliveryTime = null;
  let specificDeliveryTime = null;
  let deliveryDay = null;
  let deliveryLink = null;
  let deliveryRelated = null;
  let productRelated = null;
  let deliveryInstructions = null;

  for (const attr of noteAttributes) {
    const name = (attr.name || '').toLowerCase();
    const value = attr.value;
    
    if (name === 'delivery date') deliveryDate = parseDeliveryDate(value);
    if (name === 'delivery time') deliveryTime = value;
    if (name === 'specific delivery time') specificDeliveryTime = value;
    if (name === 'delivery day') deliveryDay = value;
    if (name === 'delivery link') deliveryLink = value;
    if (name === 'delivery related') deliveryRelated = value;
    if (name === 'product related') productRelated = value;
    if (name === 'delivery instructions') deliveryInstructions = value;
  }

  for (const item of lineItems) {
    const properties = item.properties || [];
    for (const prop of properties) {
      const name = (prop.name || '').toLowerCase();
      const value = prop.value;
      
      if (!deliveryDate && name === 'delivery date') deliveryDate = parseDeliveryDate(value);
      if (!deliveryTime && name === 'delivery time') deliveryTime = value;
      if (!specificDeliveryTime && name === 'specific delivery time') specificDeliveryTime = value;
      if (!deliveryDay && name === 'delivery day') deliveryDay = value;
      if (!deliveryLink && name === 'delivery link') deliveryLink = value;
    }
  }

  return {
    deliveryDate,
    deliveryTime,
    specificDeliveryTime,
    deliveryDay,
    deliveryLink,
    deliveryRelated,
    productRelated,
    deliveryInstructions
  };
}

async function handleOrderCreate(req, res) {
  try {
    const payload = req.body;
    
    if (!payload.id) {
      return res.status(422).json({
        success: false,
        message: 'Invalid payload: missing order ID'
      });
    }

    const orderId = String(payload.id);
    
    const existingOrder = await Order.findByOrderId(orderId);
    if (existingOrder) {
      return res.status(200).json({
        success: true,
        message: 'Order already exists',
        data: { order_id: orderId, order_number: existingOrder.order_number }
      });
    }

    const customer = payload.customer || {};
    const shippingAddress = payload.shipping_address || {};
    const shippingLines = payload.shipping_lines || [];
    const lineItems = payload.line_items || [];

    const deliveryInfo = extractDeliveryInfo(payload);

    const customerName = [customer.first_name, customer.last_name]
      .filter(Boolean)
      .join(' ') || 'Unknown Customer';

    const orderData = {
      order_id: orderId,
      order_number: payload.name || `#${payload.order_number || payload.number}`,
      customer_name: customerName,
      customer_email: payload.email || customer.email || null,
      customer_phone: customer.phone || shippingAddress.phone || null,
      delivery_date: deliveryInfo.deliveryDate,
      delivery_time: deliveryInfo.deliveryTime,
      specific_delivery_time: deliveryInfo.specificDeliveryTime,
      delivery_day: deliveryInfo.deliveryDay,
      delivery_link: deliveryInfo.deliveryLink,
      delivery_related: deliveryInfo.deliveryRelated,
      product_related: deliveryInfo.productRelated,
      delivery_instructions: deliveryInfo.deliveryInstructions,
      shipping_method: shippingLines[0]?.title || null,
      shipping_address: shippingAddress,
      notes: payload.note || null,
      reserved: false,
      order_created_at: new Date(payload.created_at || Date.now()),
      raw_payload: payload,
      tags: payload.tags || '',
      source_name: payload.source_name || ''
    };

    await Order.create(orderData);

    await OrderLineItem.createMany(orderId, lineItems);

    await timelineService.logWebhookReceived(orderId, 'orders/create');

    const ruleResult = evaluateRules(orderData, lineItems);
    
    await OrderDepartmentStatus.create(orderId, {
      dm: ruleResult.dm,
      confectionery: ruleResult.confectionery,
      design: ruleResult.design
    });

    await timelineService.logRuleEvaluated(orderId, getRuleDescription(ruleResult.rule));

    const order = await Order.getOrderDetail(orderId);

    printService.notifyFrontend('new_order', { order });

    if (ruleResult.autoprint) {
      const departments = ['dm', 'confectionery', 'design'];
      for (const dept of departments) {
        if (ruleResult[dept] !== 'NA') {
          try {
            await printService.triggerPrint(orderId, dept, 'standard', false);
          } catch (error) {
            console.error(`Auto-print failed for ${dept}:`, error.message);
          }
        }
      }
    }

    res.status(200).json({
      success: true,
      message: 'Order received and processing started',
      data: {
        order_id: orderId,
        order_number: orderData.order_number
      }
    });

  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
}

async function handleOrderCancelled(req, res) {
  try {
    const payload = req.body;
    
    if (!payload.id) {
      return res.status(422).json({
        success: false,
        message: 'Invalid payload: missing order ID'
      });
    }

    const orderId = String(payload.id);
    
    const existingOrder = await Order.findByOrderId(orderId);
    if (!existingOrder) {
      return res.status(200).json({
        success: true,
        message: 'Order not found, skipping cancellation'
      });
    }

    const cancelledJobs = await printService.cancelOrderPrintJobs(orderId);

    await Order.updateCancelledStatus(orderId, true);

    await timelineService.logOrderCancelled(orderId);

    printService.notifyFrontend('order_cancelled', { order_id: orderId });

    res.status(200).json({
      success: true,
      message: 'Order cancellation processed',
      data: {
        order_id: orderId,
        cancelled_jobs: cancelledJobs
      }
    });

  } catch (error) {
    console.error('Cancellation webhook error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
}

module.exports = {
  handleOrderCreate,
  handleOrderCancelled
};

import Order from '../models/Order.js';
import StockService from './StockService.js';
import ActivityLog from '../models/ActivityLog.js';
import AppError from '../utils/AppError.js';
import Product from '../models/Product.js';

class OrderService {
  // Create order with automatic stock deduction
  static async createOrder(orderData, userId) {
    const { products, notes } = orderData;

    if (!products || products.length === 0) {
      throw new AppError('Order must contain at least one product', 400);
    }

    let totalPrice = 0;
    const processedProducts = [];

    // Validate and process each product
    for (const item of products) {
      const product = await Product.findById(item.productId);

      if (!product) {
        throw new AppError(`Product ${item.productId} not found`, 404);
      }

      if (product.quantity < item.quantity) {
        throw new AppError(
          `Insufficient stock for ${product.name}. Available: ${product.quantity}, Requested: ${item.quantity}`,
          400
        );
      }

      processedProducts.push({
        productId: item.productId,
        quantity: item.quantity,
        price: product.price
      });

      totalPrice += product.price * item.quantity;
    }

    // Deduct stock for each product
    for (const item of processedProducts) {
      await StockService.decreaseStock(item.productId, item.quantity, userId, {
        orderCreation: true
      });
    }

    // Create order
    const order = await Order.create({
      products: processedProducts,
      totalPrice,
      createdBy: userId,
      notes
    });

    // Log activity
    await ActivityLog.create({
      userId,
      action: 'ORDER_CREATED',
      orderId: order._id,
      details: { productCount: processedProducts.length, totalPrice },
      description: `Order created with ${processedProducts.length} products`
    });

    return await order.populate('products.productId createdBy');
  }

  // Update order status
  static async updateOrderStatus(orderId, status, userId) {
    const validStatuses = ['CREATED', 'PROCESSED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

    if (!validStatuses.includes(status)) {
      throw new AppError('Invalid order status', 400);
    }

    const order = await Order.findByIdAndUpdate(
      orderId,
      { status },
      { new: true, runValidators: true }
    ).populate('products.productId createdBy');

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    // Log activity
    await ActivityLog.create({
      userId,
      action: 'ORDER_UPDATED',
      orderId,
      details: { newStatus: status },
      description: `Order status updated to ${status}`
    });

    return order;
  }

  // Cancel order and restore stock
  static async cancelOrder(orderId, userId) {
    const order = await Order.findById(orderId);

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    if (order.status === 'CANCELLED') {
      throw new AppError('Order is already cancelled', 400);
    }

    // Restore stock for each product
    for (const item of order.products) {
      await StockService.increaseStock(item.productId, item.quantity, userId, {
        orderCancellation: true,
        orderId
      });
    }

    order.status = 'CANCELLED';
    await order.save();

    // Log activity
    await ActivityLog.create({
      userId,
      action: 'ORDER_UPDATED',
      orderId,
      details: { action: 'CANCELLED' },
      description: 'Order cancelled and stock restored'
    });

    return order;
  }
}

export default OrderService;

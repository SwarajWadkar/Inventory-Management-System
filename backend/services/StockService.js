import Product from '../models/Product.js';
import ActivityLog from '../models/ActivityLog.js';
import AppError from '../utils/AppError.js';

class StockService {
  // Increase stock atomically
  static async increaseStock(productId, quantity, userId, details = {}) {
    if (quantity <= 0) {
      throw new AppError('Quantity must be positive', 400);
    }

    const product = await Product.findByIdAndUpdate(
      productId,
      { $inc: { quantity } },
      { new: true, runValidators: true }
    );

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    // Log activity
    await ActivityLog.create({
      userId,
      action: 'STOCK_INCREASE',
      productId,
      details: { quantity, ...details },
      description: `Stock increased by ${quantity}`
    });

    return product;
  }

  // Decrease stock atomically with validation
  static async decreaseStock(productId, quantity, userId, details = {}) {
    if (quantity <= 0) {
      throw new AppError('Quantity must be positive', 400);
    }

    const product = await Product.findById(productId);

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    if (product.quantity < quantity) {
      throw new AppError(
        `Insufficient stock. Available: ${product.quantity}, Requested: ${quantity}`,
        400
      );
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      productId,
      { $inc: { quantity: -quantity } },
      { new: true, runValidators: true }
    );

    // Log activity
    await ActivityLog.create({
      userId,
      action: 'STOCK_DECREASE',
      productId,
      details: { quantity, ...details },
      description: `Stock decreased by ${quantity}`
    });

    return updatedProduct;
  }

  // Check if stock is low
  static async checkLowStock(product) {
    return product.quantity <= product.lowStockThreshold;
  }

  // Get all low stock products
  static async getLowStockProducts() {
    return await Product.find({
      $expr: { $lte: ['$quantity', '$lowStockThreshold'] },
      isActive: true
    });
  }
}

export default StockService;

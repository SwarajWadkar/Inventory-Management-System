import StockService from '../services/StockService.js';
import ActivityLog from '../models/ActivityLog.js';
import Product from '../models/Product.js';

export const initializeSocketHandlers = (io) => {
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user._id}`);

    // Join user to personal room
    socket.join(`user:${socket.user._id}`);

    // Join role-based rooms
    socket.join(`role:${socket.user.role}`);

    // Listen for real-time events
    socket.on('inventory:request-update', async (data) => {
      try {
        const { productId } = data;
        const product = await Product.findById(productId);

        if (!product) {
          socket.emit('error', 'Product not found');
          return;
        }

        // Emit to all users
        io.emit('inventory:update', {
          productId,
          quantity: product.quantity,
          lowStockThreshold: product.lowStockThreshold,
          isLowStock: product.quantity <= product.lowStockThreshold,
          timestamp: new Date()
        });
      } catch (error) {
        socket.emit('error', error.message);
      }
    });

    // Listen for stock increase request
    socket.on('inventory:increase-stock', async (data) => {
      try {
        const { productId, quantity } = data;

        const product = await StockService.increaseStock(productId, quantity, socket.user._id, {
          socketAction: true
        });

        // Broadcast to all users
        io.emit('inventory:update', {
          productId,
          quantity: product.quantity,
          lowStockThreshold: product.lowStockThreshold,
          isLowStock: product.quantity <= product.lowStockThreshold,
          timestamp: new Date()
        });

        // Log activity
        const log = await ActivityLog.findOne({ productId })
          .sort({ timestamp: -1 })
          .populate('userId', 'name email role');

        io.emit('activity:new', log);
      } catch (error) {
        socket.emit('error', error.message);
      }
    });

    // Listen for stock decrease request
    socket.on('inventory:decrease-stock', async (data) => {
      try {
        const { productId, quantity } = data;

        const product = await StockService.decreaseStock(productId, quantity, socket.user._id, {
          socketAction: true
        });

        // Broadcast to all users
        io.emit('inventory:update', {
          productId,
          quantity: product.quantity,
          lowStockThreshold: product.lowStockThreshold,
          isLowStock: product.quantity <= product.lowStockThreshold,
          timestamp: new Date()
        });

        // Check and notify if low stock
        if (product.quantity <= product.lowStockThreshold) {
          io.to('role:admin')
            .to('role:manager')
            .emit('inventory:low-stock', {
              productId,
              name: product.name,
              quantity: product.quantity,
              threshold: product.lowStockThreshold,
              timestamp: new Date()
            });
        }

        // Log activity
        const log = await ActivityLog.findOne({ productId })
          .sort({ timestamp: -1 })
          .populate('userId', 'name email role');

        io.emit('activity:new', log);
      } catch (error) {
        socket.emit('error', error.message);
      }
    });

    // Listen for order creation notification
    socket.on('order:created', async (data) => {
      try {
        // Notify all managers and admins
        io.to('role:admin')
          .to('role:manager')
          .emit('order:created', {
            orderId: data.orderId,
            totalPrice: data.totalPrice,
            productCount: data.productCount,
            createdBy: data.createdBy,
            timestamp: new Date()
          });
      } catch (error) {
        socket.emit('error', error.message);
      }
    });

    // Listen for activity log request
    socket.on('activity:fetch-recent', async (data) => {
      try {
        const { limit = 10 } = data;

        const logs = await ActivityLog.find()
          .limit(limit)
          .sort({ timestamp: -1 })
          .populate('userId', 'name email role')
          .populate('productId', 'name sku');

        socket.emit('activity:recent', logs);
      } catch (error) {
        socket.emit('error', error.message);
      }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user._id}`);
      socket.leave(`user:${socket.user._id}`);
      socket.leave(`role:${socket.user.role}`);
    });

    // Error handling
    socket.on('error', (error) => {
      console.error(`Socket error for user ${socket.user._id}:`, error);
    });
  });
};

export default initializeSocketHandlers;

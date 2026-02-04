import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    action: {
      type: String,
      required: true,
      enum: {
        values: ['CREATE', 'UPDATE', 'DELETE', 'STOCK_INCREASE', 'STOCK_DECREASE', 'ORDER_CREATED', 'ORDER_UPDATED'],
        message: 'Invalid action type'
      }
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order'
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    description: String
  },
  {
    timestamps: { createdAt: 'timestamp', updatedAt: false }
  }
);

// Index for querying
activityLogSchema.index({ userId: 1 });
activityLogSchema.index({ action: 1 });
activityLogSchema.index({ timestamp: -1 });
activityLogSchema.index({ productId: 1 });

// Populate user details
activityLogSchema.pre(/^find/, function () {
  this.populate('userId', 'name email role')
    .populate('productId', 'name sku')
    .populate('orderId', 'status');
});

export default mongoose.model('ActivityLog', activityLogSchema);

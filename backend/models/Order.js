import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    products: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: true
        },
        quantity: {
          type: Number,
          required: true,
          min: [1, 'Quantity must be at least 1']
        },
        price: Number
      }
    ],
    totalPrice: {
      type: Number,
      required: true,
      min: [0, 'Total price cannot be negative']
    },
    status: {
      type: String,
      enum: {
        values: ['CREATED', 'PROCESSED', 'SHIPPED', 'DELIVERED', 'CANCELLED'],
        message: 'Status must be CREATED, PROCESSED, SHIPPED, DELIVERED, or CANCELLED'
      },
      default: 'CREATED'
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    notes: String
  },
  {
    timestamps: true
  }
);

// Populate product details
orderSchema.pre(/^find/, function () {
  this.populate('products.productId', 'name sku price')
    .populate('createdBy', 'name email');
});

export default mongoose.model('Order', orderSchema);

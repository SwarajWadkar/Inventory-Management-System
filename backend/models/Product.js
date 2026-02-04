import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a product name'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    sku: {
      type: String,
      required: [true, 'Please provide a SKU'],
      unique: true,
      trim: true,
      uppercase: true,
      index: true
    },
    category: {
      type: String,
      required: [true, 'Please provide a category'],
      enum: {
        values: ['Electronics', 'Furniture', 'Clothing', 'Books', 'Food', 'Other'],
        message: 'Category must be one of: Electronics, Furniture, Clothing, Books, Food, Other'
      }
    },
    price: {
      type: Number,
      required: [true, 'Please provide a price'],
      min: [0, 'Price cannot be negative']
    },
    quantity: {
      type: Number,
      required: [true, 'Please provide quantity'],
      default: 0,
      min: [0, 'Quantity cannot be negative']
    },
    lowStockThreshold: {
      type: Number,
      default: 10,
      min: [0, 'Threshold cannot be negative']
    },
    location: {
      type: String,
      required: [true, 'Please provide a location/warehouse'],
      trim: true
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters']
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Index for quick searches
productSchema.index({ sku: 1 });
productSchema.index({ name: 'text' });
productSchema.index({ category: 1 });

export default mongoose.model('Product', productSchema);

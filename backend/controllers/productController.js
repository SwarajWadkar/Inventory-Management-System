import Product from '../models/Product.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';
import ActivityLog from '../models/ActivityLog.js';
import { validationResult } from 'express-validator';

// Get all products with pagination and search
export const getProducts = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 10, search, category } = req.query;
  const skip = (page - 1) * limit;

  const query = { isActive: true };

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } }
    ];
  }

  if (category) {
    query.category = category;
  }

  const products = await Product.find(query)
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });

  const total = await Product.countDocuments(query);

  res.status(200).json({
    success: true,
    data: products,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit)
    }
  });
});

// Get single product
export const getProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  res.status(200).json({
    success: true,
    data: product
  });
});

// Create product (Admin, Manager only)
export const createProduct = asyncHandler(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const product = await Product.create(req.body);

  // Log activity
  await ActivityLog.create({
    userId: req.user._id,
    action: 'CREATE',
    productId: product._id,
    details: product.toObject(),
    description: `Product '${product.name}' created`
  });

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: product
  });
});

// Update product
export const updateProduct = asyncHandler(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  // Log activity
  await ActivityLog.create({
    userId: req.user._id,
    action: 'UPDATE',
    productId: product._id,
    details: req.body,
    description: `Product '${product.name}' updated`
  });

  res.status(200).json({
    success: true,
    message: 'Product updated successfully',
    data: product
  });
});

// Delete product (Admin only)
export const deleteProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  product.isActive = false;
  await product.save();

  // Log activity
  await ActivityLog.create({
    userId: req.user._id,
    action: 'DELETE',
    productId: product._id,
    details: { deletedProduct: product.toObject() },
    description: `Product '${product.name}' deleted`
  });

  res.status(200).json({
    success: true,
    message: 'Product deleted successfully'
  });
});

// Get low stock products
export const getLowStockProducts = asyncHandler(async (req, res, next) => {
  const products = await Product.find({
    $expr: { $lte: ['$quantity', '$lowStockThreshold'] },
    isActive: true
  }).sort({ quantity: 1 });

  res.status(200).json({
    success: true,
    data: products
  });
});

// Get product categories
export const getCategories = asyncHandler(async (req, res, next) => {
  const categories = ['Electronics', 'Furniture', 'Clothing', 'Books', 'Food', 'Other'];

  res.status(200).json({
    success: true,
    data: categories
  });
});

// Export products as CSV
export const exportCSV = asyncHandler(async (req, res, next) => {
  const products = await Product.find({ isActive: true });

  const csvHeader = 'Name,SKU,Category,Price,Quantity,Low Stock Threshold,Location\n';
  const csvRows = products.map((p) =>
    `"${p.name}","${p.sku}","${p.category}",${p.price},${p.quantity},${p.lowStockThreshold},"${p.location}"`
  );

  const csv = csvHeader + csvRows.join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="products.csv"');
  res.send(csv);
});

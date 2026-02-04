import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import ActivityLog from '../models/ActivityLog.js';

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('📦 Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});
    await ActivityLog.deleteMany({});
    console.log('🗑️ Cleared existing data');

    // Create users
    const users = await User.create([
      {
        name: 'Admin User',
        email: 'admin@warehouse.com',
        password: 'Admin@123',
        role: 'admin'
      },
      {
        name: 'John Manager',
        email: 'manager@warehouse.com',
        password: 'Manager@123',
        role: 'manager'
      },
      {
        name: 'Jane Staff',
        email: 'staff@warehouse.com',
        password: 'Staff@123',
        role: 'staff'
      }
    ]);
    console.log('✅ Users created');

    // Create products
    const products = await Product.insertMany([
      {
        name: 'Laptop Dell XPS 13',
        sku: 'LAPTOP-DELL-001',
        category: 'Electronics',
        price: 1299.99,
        quantity: 15,
        lowStockThreshold: 5,
        location: 'Warehouse A - Shelf 1',
        description: 'High-performance laptop for professionals'
      },
      {
        name: 'Wireless Mouse Logitech',
        sku: 'MOUSE-LOG-001',
        category: 'Electronics',
        price: 49.99,
        quantity: 3,
        lowStockThreshold: 10,
        location: 'Warehouse A - Shelf 2',
        description: 'Ergonomic wireless mouse'
      },
      {
        name: 'Office Chair Pro',
        sku: 'CHAIR-OFF-001',
        category: 'Furniture',
        price: 299.99,
        quantity: 8,
        lowStockThreshold: 3,
        location: 'Warehouse B - Shelf 5',
        description: 'Comfortable ergonomic office chair'
      },
      {
        name: 'Standing Desk Electric',
        sku: 'DESK-ELEC-001',
        category: 'Furniture',
        price: 599.99,
        quantity: 5,
        lowStockThreshold: 2,
        location: 'Warehouse B - Shelf 6',
        description: 'Adjustable electric standing desk'
      },
      {
        name: 'Computer Monitor 27"',
        sku: 'MONITOR-27-001',
        category: 'Electronics',
        price: 399.99,
        quantity: 20,
        lowStockThreshold: 5,
        location: 'Warehouse A - Shelf 3',
        description: '4K UHD monitor with HDR support'
      },
      {
        name: 'Mechanical Keyboard RGB',
        sku: 'KEYBOARD-RGB-001',
        category: 'Electronics',
        price: 159.99,
        quantity: 12,
        lowStockThreshold: 8,
        location: 'Warehouse A - Shelf 4',
        description: 'Professional mechanical gaming keyboard'
      },
      {
        name: 'USB-C Hub 7-Port',
        sku: 'HUB-USB-C-001',
        category: 'Electronics',
        price: 89.99,
        quantity: 25,
        lowStockThreshold: 10,
        location: 'Warehouse C - Shelf 1',
        description: 'Compact 7-port USB-C hub'
      },
      {
        name: 'Desk Lamp LED',
        sku: 'LAMP-LED-001',
        category: 'Furniture',
        price: 79.99,
        quantity: 2,
        lowStockThreshold: 5,
        location: 'Warehouse C - Shelf 2',
        description: 'Adjustable LED desk lamp'
      },
      {
        name: 'Notebook A4 (100 sheets)',
        sku: 'NOTEBOOK-A4-001',
        category: 'Books',
        price: 5.99,
        quantity: 150,
        lowStockThreshold: 50,
        location: 'Warehouse C - Shelf 3',
        description: 'Professional A4 notebook'
      },
      {
        name: 'Pen Set Premium (10 pcs)',
        sku: 'PEN-PREMIUM-001',
        category: 'Books',
        price: 24.99,
        quantity: 45,
        lowStockThreshold: 20,
        location: 'Warehouse C - Shelf 4',
        description: 'Premium ballpoint pen set'
      }
    ]);
    console.log('✅ Products created');

    // Create sample orders
    const orders = await Order.insertMany([
      {
        products: [
          {
            productId: products[0]._id,
            quantity: 2,
            price: products[0].price
          },
          {
            productId: products[5]._id,
            quantity: 1,
            price: products[5].price
          }
        ],
        totalPrice: products[0].price * 2 + products[5].price,
        status: 'PROCESSED',
        createdBy: users[1]._id
      },
      {
        products: [
          {
            productId: products[2]._id,
            quantity: 3,
            price: products[2].price
          }
        ],
        totalPrice: products[2].price * 3,
        status: 'CREATED',
        createdBy: users[2]._id
      }
    ]);
    console.log('✅ Orders created');

    // Create activity logs
    await ActivityLog.insertMany([
      {
        userId: users[0]._id,
        action: 'CREATE',
        productId: products[0]._id,
        details: { created: true },
        description: 'Product created'
      },
      {
        userId: users[1]._id,
        action: 'STOCK_INCREASE',
        productId: products[1]._id,
        details: { quantity: 5 },
        description: 'Stock increased by 5'
      },
      {
        userId: users[2]._id,
        action: 'ORDER_CREATED',
        orderId: orders[0]._id,
        productId: products[0]._id,
        details: { quantity: 2 },
        description: 'Order created'
      }
    ]);
    console.log('✅ Activity logs created');

    console.log('\n✨ Database seeded successfully!');
    console.log('\n📝 Test Credentials:');
    console.log('   Admin: admin@warehouse.com / Admin@123');
    console.log('   Manager: manager@warehouse.com / Manager@123');
    console.log('   Staff: staff@warehouse.com / Staff@123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedData();

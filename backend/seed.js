const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');
const Sale = require('./models/Sale');
const User = require('./models/User');

dotenv.config();

const productsData = [
  {
    name: 'Hydrating Matte Foundation',
    brand: 'GlowBeauty',
    category: 'Makeup',
    price: 35.00,
    stock: 120,
    description: 'Long-lasting matte finish with hydrating elements.',
    imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=400'
  },
  {
    name: 'Vitamin C Brightening Serum',
    brand: 'SkinGlow',
    category: 'Skincare',
    price: 45.00,
    stock: 80,
    description: 'Powerful antioxidant serum for radiant skin.',
    imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=400'
  },
  {
    name: 'Liquid Eyeliner Pen',
    brand: 'EyeMazing',
    category: 'Makeup',
    price: 18.50,
    stock: 200,
    description: 'Waterproof precision tip eyeliner.',
    imageUrl: 'https://images.unsplash.com/photo-1631555513222-6b95574c8bc4?auto=format&fit=crop&q=80&w=400'
  },
  {
    name: 'Rose Water Toner',
    brand: 'PetalFresh',
    category: 'Skincare',
    price: 22.00,
    stock: 95,
    description: 'Refreshing facial toner with natural rose extract.',
    imageUrl: 'https://images.unsplash.com/photo-1608248593853-2bd1cf006a8e?auto=format&fit=crop&q=80&w=400'
  },
  {
    name: 'Velvet Lip Tint',
    brand: 'GlowBeauty',
    category: 'Makeup',
    price: 24.00,
    stock: 150,
    description: 'Smooth application and transfer-proof color.',
    imageUrl: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&q=80&w=400'
  },
  {
    name: 'Midnight Bloom Perfume',
    brand: 'AromaLux',
    category: 'Fragrance',
    price: 75.00,
    stock: 45,
    description: 'Elegant evening fragrance with floral notes.',
    imageUrl: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&q=80&w=400'
  },
  {
    name: 'Hyaluronic Acid Moisturizer',
    brand: 'SkinGlow',
    category: 'Skincare',
    price: 32.00,
    stock: 110,
    description: 'Deep hydration for all skin types.',
    imageUrl: 'https://images.unsplash.com/photo-1615397323201-447dd86101ba?auto=format&fit=crop&q=80&w=400'
  },
  {
    name: 'Volumizing Mascara',
    brand: 'EyeMazing',
    category: 'Makeup',
    price: 20.00,
    stock: 75,
    description: 'Thickens and lengthens lashes dramatically.',
    imageUrl: 'https://images.unsplash.com/photo-1512496015851-a1c84877bc99?auto=format&fit=crop&q=80&w=400'
  }
];

const seedDB = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected.');

    console.log('Clearing old data...');
    await Product.deleteMany({});
    await Sale.deleteMany({});
    // Do not delete users, or we can just ensure a user exists

    console.log('Ensuring a default user exists...');
    let user = await User.findOne({});
    if (!user) {
      user = await User.create({
        name: 'Demo Admin',
        email: 'admin@glowguard.com',
        password: 'hashedpassword',
        role: 'admin'
      });
    }

    console.log('Inserting products...');
    const insertedProducts = await Product.insertMany(productsData);
    
    console.log('Generating sales over the last 7 days...');
    const sales = [];
    const methods = ['cash', 'card', 'online'];
    
    const today = new Date();
    for (let i = 0; i < 50; i++) {
      const randomProduct = insertedProducts[Math.floor(Math.random() * insertedProducts.length)];
      const randomQty = Math.floor(Math.random() * 3) + 1;
      const method = methods[Math.floor(Math.random() * methods.length)];
      
      // random day within last 7 days
      const saleDate = new Date(today);
      saleDate.setDate(today.getDate() - Math.floor(Math.random() * 7));
      // random time in the day
      saleDate.setHours(Math.floor(Math.random() * 24));
      
      sales.push({
        product: randomProduct._id,
        quantity: randomQty,
        totalPrice: randomQty * randomProduct.price,
        soldBy: user._id,
        paymentMethod: method,
        createdAt: saleDate,
        updatedAt: saleDate
      });
    }

    await Sale.insertMany(sales);
    console.log(`Successfully seeded ${insertedProducts.length} products and ${sales.length} sales.`);
    
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedDB();

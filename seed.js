/**
 * Dermiq — Database Seed Script
 * Run: node seed.js  (from root dermiq folder)
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: './backend/.env' });

const Category = require('./backend/models/Category');
const Product = require('./backend/models/Product');
const User = require('./backend/models/User');

const categories = [
  { name: 'Cleansers' },
  { name: 'Serums' },
  { name: 'Moisturizers' },
  { name: 'Eye Care' },
  { name: 'SPF & Protection' },
  { name: 'Treatments' },
];

const seedDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected to MongoDB');

  await Category.deleteMany({});
  await Product.deleteMany({});
  console.log('🗑  Cleared existing data');

  const createdCategories = await Category.insertMany(categories);
  const catMap = {};
  createdCategories.forEach((c) => { catMap[c.name] = c._id; });
  console.log('📂 Categories seeded:', Object.keys(catMap).join(', '));

  const products = [
    // ── CLEANSERS ──
    {
      name: 'Gentle Foam Cleanser',
      description: 'A pH-balanced foam cleanser that removes impurities without stripping the skin barrier. Formulated with ceramides and niacinamide.',
      price: 38.00, stock: 50,
      image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&h=400&fit=crop',
      category: catMap['Cleansers'],
    },
    {
      name: 'Micellar Oil Cleanser',
      description: 'A bi-phase micellar oil that effortlessly dissolves SPF, makeup, and pollutants. Leaves skin soft and hydrated.',
      price: 54.00, stock: 35,
      image: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=400&h=400&fit=crop',
      category: catMap['Cleansers'],
    },
    // ── SERUMS ──
    {
      name: 'Vitamin C Brightening Serum',
      description: 'A 15% L-ascorbic acid serum that visibly reduces dark spots, evens skin tone, and boosts collagen production.',
      price: 89.00, stock: 40,
      image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&h=400&fit=crop',
      category: catMap['Serums'],
    },
    {
      name: 'Hyaluronic Acid Hydra Serum',
      description: 'Multi-molecular weight hyaluronic acid delivers deep and surface hydration for plump, bouncy skin.',
      price: 72.00, stock: 60,
      image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=400&h=400&fit=crop',
      category: catMap['Serums'],
    },
    {
      name: 'Retinol Renewal Serum',
      description: 'Encapsulated 0.3% retinol with bakuchiol for visible anti-aging benefits with minimal irritation.',
      price: 95.00, stock: 25,
      image: 'https://images.unsplash.com/photo-1631390108455-4280b2d2a9b6?w=400&h=400&fit=crop',
      category: catMap['Serums'],
    },
    // ── MOISTURIZERS ──
    {
      name: 'Rich Barrier Moisturizer',
      description: 'A deeply nourishing moisturizer with ceramides, peptides, and shea butter to restore the skin barrier.',
      price: 68.00, stock: 45,
      image: 'https://images.unsplash.com/photo-1625772452859-1c03d5bf1137?w=400&h=400&fit=crop',
      category: catMap['Moisturizers'],
    },
    {
      name: 'Lightweight Gel Moisturizer',
      description: 'Oil-free, water-gel formula perfect for oily and combination skin. Provides 72-hour hydration.',
      price: 55.00, stock: 55,
      image: 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=400&h=400&fit=crop',
      category: catMap['Moisturizers'],
    },
    // ── EYE CARE ──
    {
      name: 'Peptide Eye Cream',
      description: 'Targets fine lines, puffiness, and dark circles with a complex of 5 peptides and caffeine.',
      price: 78.00, stock: 30,
      image: 'https://images.unsplash.com/photo-1591019479261-1a103585c559?w=400&h=400&fit=crop',
      category: catMap['Eye Care'],
    },
    {
      name: 'Retinol Eye Renewal Cream',
      description: 'Gentle microencapsulated retinol eye treatment to smooth crow\'s feet and lift the eye area.',
      price: 88.00, stock: 20,
      image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop',
      category: catMap['Eye Care'],
    },
    // ── SPF ──
    {
      name: 'Mineral SPF 50 Sunscreen',
      description: '100% mineral broad-spectrum SPF 50 with zinc oxide. Invisible finish, reef-safe, and non-comedogenic.',
      price: 48.00, stock: 70,
      image: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=400&h=400&fit=crop',
      category: catMap['SPF & Protection'],
    },
    // ── TREATMENTS ──
    {
      name: 'AHA/BHA Exfoliating Toner',
      description: 'A dual-acid exfoliating toner with 5% glycolic acid and 2% salicylic acid for refined pores and glow.',
      price: 62.00, stock: 38,
      image: 'https://images.unsplash.com/photo-1576426863848-c21f53c60b19?w=400&h=400&fit=crop',
      category: catMap['Treatments'],
    },
    {
      name: 'Overnight Repair Mask',
      description: 'A rich overnight sleeping mask with niacinamide, centella, and snow mushroom extract for morning glow.',
      price: 74.00, stock: 42,
      image: 'https://images.unsplash.com/photo-1612817288484-6f916006741a?w=400&h=400&fit=crop',
      category: catMap['Treatments'],
    },
  ];

  await Product.insertMany(products);
  console.log(`🧴 ${products.length} products seeded with proper skincare images`);

  const adminExists = await User.findOne({ email: 'admin@dermiq.com' });
  if (!adminExists) {
    await User.create({ name: 'Dermiq Admin', email: 'admin@dermiq.com', password: 'admin123456', role: 'admin' });
    console.log('👤 Admin: admin@dermiq.com / admin123456');
  }

  console.log('\n✨ Dermiq database seeded!\n');
  process.exit(0);
};

seedDB().catch((err) => { console.error('❌ Seed failed:', err); process.exit(1); });

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import MenuItem from './models/MenuItem.js';

dotenv.config();

const MENU_ITEMS = [
  {
    id: 1,
    name: 'Chocolate Chip Cookies',
    description: 'Classic chocolate chip cookies with gooey centers.',
    price: 2.5,
    category: 'Sweets',
    image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=600&h=400&fit=crop',
  },
  {
    id: 2,
    name: 'Blueberry Muffins',
    description: 'Fluffy muffins bursting with fresh blueberries.',
    price: 3.5,
    category: 'Pastries',
    image: 'https://images.unsplash.com/photo-1587668178277-295251f900ce?w=600&h=400&fit=crop',
  },
  {
    id: 3,
    name: 'Buttermilk Biscuits',
    description: 'Thin, soft biscuits with sweet or savory fillings.',
    price: 6,
    category: 'Breads',
    image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=600&h=400&fit=crop',
  },
  {
    id: 4,
    name: 'Cinnamon Rolls',
    description: 'Soft, gooey cinnamon rolls with cream cheese frosting.',
    price: 4,
    category: 'Pastries',
    image: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=600&h=400&fit=crop',
  },
  {
    id: 5,
    name: 'Fudge Brownies',
    description: 'Rich, chocolatey brownies with walnuts.',
    price: 3.5,
    category: 'Sweets',
    image: 'https://images.unsplash.com/photo-1607478900766-efe13248b125?w=600&h=400&fit=crop',
  },
  {
    id: 6,
    name: 'Danish Pastries',
    description: 'Flaky danish pastries with fruit or cheese fillings.',
    price: 4.5,
    category: 'Pastries',
    image: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=600&h=400&fit=crop',
  },
  {
    id: 7,
    name: 'Apple Pie',
    description: 'Classic apple pie with cinnamon and lattice crust.',
    price: 18,
    category: 'Cakes & Pies',
    image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600&h=400&fit=crop',
  },
  {
    id: 8,
    name: 'Glazed Donuts',
    description: 'Fresh donuts with various glazes and toppings.',
    price: 2.5,
    category: 'Sweets',
    image: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=600&h=400&fit=crop',
  },
];

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('📦 Connected to MongoDB');

    // Clear existing data
    await MenuItem.deleteMany({});
    console.log('🧹 Cleared existing menu items');

    // Insert new data
    const result = await MenuItem.insertMany(MENU_ITEMS);
    console.log(`✅ Seeded ${result.length} menu items successfully!`);

    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();

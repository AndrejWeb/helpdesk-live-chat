import mongoose from 'mongoose';
import config from '../config';
import User from '../models/User';

async function checkAndSeed(): Promise<void> {
  try {
    await mongoose.connect(config.mongoUri);
    const count = await User.countDocuments();
    
    if (count === 0) {
      console.log('📦 Empty database detected, running seed...');
      await mongoose.disconnect();
      // Import and run the full seed (it has its own connection)
      await import('./index');
    } else {
      console.log(`📦 Database has ${count} users, skipping seed`);
      await mongoose.disconnect();
    }
  } catch (error) {
    console.error('Seed check failed:', error);
    await mongoose.disconnect();
  }
}

checkAndSeed();

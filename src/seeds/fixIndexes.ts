import 'dotenv/config';
import mongoose from 'mongoose';
import { User } from '../../models/User';

async function main() {
  await mongoose.connect(process.env.MONGO_URI as string);

  try {
    // удаляем старый проблемный индекс
    await User.collection.dropIndex('googleId_1');
    console.log('Dropped old googleId index');
  } catch (e: any) {
    console.log('Index not found or already dropped:', e.message);
  }

  // пересоздаём индексы по схеме (где уже partialFilterExpression)
  await User.syncIndexes();
  console.log('Re-synced indexes');

  await mongoose.disconnect();
}

main().catch(console.error);

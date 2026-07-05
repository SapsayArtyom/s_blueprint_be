/**
 * Migration: synchronize `order` field for exercises in all programs.
 * Sets order = array index for each exercise in each day.
 * Only updates programs where at least one `order` differs.
 *
 * Run: npx ts-node src/seeds/migrateExerciseOrder.ts
 */
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

async function migrate() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI not set');

  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  const db = mongoose.connection.db!;
  const collection = db.collection('programs');

  const programs = await collection.find({}).toArray();
  let updatedPrograms = 0;
  let updatedExercises = 0;

  for (const program of programs) {
    let modified = false;

    for (const phase of program.phases ?? []) {
      for (const week of phase.weeks ?? []) {
        for (const day of week.days ?? []) {
          if (!Array.isArray(day.exercises)) continue;

          day.exercises = day.exercises.map((ex: any, index: number) => {
            if (ex.order !== index) {
              modified = true;
              updatedExercises++;
              return { ...ex, order: index };
            }
            return ex;
          });
        }
      }
    }

    if (modified) {
      await collection.replaceOne({ _id: program._id }, program);
      updatedPrograms++;
    }
  }

  console.log(
    `Migration complete. Updated ${updatedPrograms} programs and ${updatedExercises} exercises.`
  );
  await mongoose.disconnect();
}

migrate().catch((err) => {
  console.error(err);
  process.exit(1);
});

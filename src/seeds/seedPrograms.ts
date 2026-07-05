import 'dotenv/config';
import mongoose from 'mongoose';
import { ExerciseCatalog } from '../../models/ExercisesCatalog';
import { Program } from '../../models/Program';
import { User } from '../../models/User';
import { exercisesSeed } from './data/exersises';
import { programsSeed } from './data/programs';
import { usersSeed } from './data/users';

function normalizeProgramSets(p: any) {
  for (const ph of p.phases) {
    for (const w of ph.weeks) {
      for (const d of w.days) {
        for (const ex of d.exercises) {
          // Убеждаемся, что sets имеет правильную структуру
          if (!ex.sets || typeof ex.sets !== 'object') {
            ex.sets = {
              count: ex.count || 1,
              reps: ex.count || 1,
              rpe: undefined,
              restSec: undefined,
            };
          } else if (Array.isArray(ex.sets)) {
            // Если sets - массив, конвертируем в объект
            ex.sets = {
              count: ex.sets.length || 1,
              reps: ex.sets[0]?.reps || ex.count || 1,
              rpe: ex.sets[0]?.rpe,
              restSec: ex.sets[0]?.restSec,
            };
          }
          // Если sets уже объект правильной структуры, оставляем как есть
        }
      }
    }
  }
}

async function ensureUsers() {
    const byEmail = new Map<string, any>();
    for (const u of usersSeed) {
        let doc = await User.findOne({ email: u.email });
        if (!doc) doc = await User.create({ email: u.email, name: u.name });
        byEmail.set(u.email, doc);
    }
    return byEmail;
}

async function ensureExercises() {
    const map = new Map<string, mongoose.Types.ObjectId>();
    
    // Очищаем и пересоздаем все упражнения для обеспечения актуальности
    await ExerciseCatalog.deleteMany({});
    
    for (const ex of exercisesSeed) {
        const doc = await ExerciseCatalog.create(ex);
        map.set(ex.slug, doc._id);
    }
    
    console.log(`Created ${exercisesSeed.length} exercises in catalog`);
    return map;
}

function resolveProgramSlugs(p: any, slugToId: Map<string, mongoose.Types.ObjectId>) {
    for (const ph of p.phases) {
        for (const w of ph.weeks) {
            for (const d of w.days) {
                for (const e of d.exercises) {
                    const exerciseId = slugToId.get(e.slug);
                    if (!exerciseId) {
                        console.warn(`Exercise with slug "${e.slug}" not found in catalog`);
                        continue;
                    }
                    // Заменяем slug на exercise, сохраняя все остальные поля
                    e.exercise = exerciseId;
                    delete e.slug;
                }
                // Фильтруем упражнения без exercise
                d.exercises = d.exercises.filter((e: any) => e.exercise);
            }
        }
    }
}

async function upsertPrograms(
    usersByEmail: Map<string, any>,
    slugToId: Map<string, mongoose.Types.ObjectId>,
) {
    for (const p of programsSeed) {
        const user = usersByEmail.get(p.email);
        if (!user) throw new Error(`User not found for email ${p.email}`);

        const payload = {
            user: user._id,
            title: p.title,
            isActive: !!p.isActive,
            phases: JSON.parse(JSON.stringify(p.phases))
        };
        resolveProgramSlugs(payload, slugToId);
        normalizeProgramSets(payload);

        // Полное удаление и пересоздание программы для обеспечения актуальности
        await Program.deleteMany({ user: user._id, title: p.title });
        await Program.create(payload as any);
        console.log(`Recreated program: ${p.title} for ${p.email}`);

        // Если программа активируется — выключаем остальные
        if (p.isActive) {
            await Program.updateMany(
                { user: user._id, title: { $ne: p.title } },
                { $set: { isActive: false } },
            );
        }
    }
}

async function main() {
    const uri = process.env.MONGODB_URI!;
    if (!uri) throw new Error('MONGODB_URI is not set');
    
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');
    
    const users = await ensureUsers();
    console.log(`Ensured ${users.size} users`);
    
    const exMap = await ensureExercises();
    console.log(`Mapped ${exMap.size} exercises`);
    
    await upsertPrograms(users, exMap);
    
    await mongoose.disconnect();
    console.log('Seeding completed successfully.');
}

main().catch((err) => {
    console.error('Seeding failed:', err);
    process.exit(1);
});

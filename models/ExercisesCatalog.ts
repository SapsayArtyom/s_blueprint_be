// models/ExerciseCatalog.ts
import { Schema, model, Types } from 'mongoose';

export interface IExerciseCatalog {
  _id: Types.ObjectId;
  slug: string;              // "barbell-bench-press"
  name: string;              // "Жим лёжа со штангой"
  equipment?: string[];      // ["barbell","bench"]
  primaryMuscles?: string[]; // ["chest","triceps"]
  secondaryMuscles?: string[];
  techniqueNotes?: string;   // текст с подсказками по технике
  createdAt: Date;
}

const exerciseCatalogSchema = new Schema<IExerciseCatalog>({
  slug: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  equipment: [String],
  primaryMuscles: [String],
  secondaryMuscles: [String],
  techniqueNotes: String,
  createdAt: { type: Date, default: Date.now }
});

export const ExerciseCatalog = model<IExerciseCatalog>('ExerciseCatalog', exerciseCatalogSchema);

// models/Program.ts
import { model, Schema, Types } from 'mongoose';

export interface ISetPrescription {
  count: number;            // количество подходов
  reps?: number;            // целевое число повторений
  rpe?: number;             // целевая сложность (RPE), если используешь
  restSec?: number;         // целевой отдых, сек
}

export interface IExercisePrescription {
  _id?: Types.ObjectId;     // уникальный ID упражнения
  exercise: Types.ObjectId; // ref -> ExerciseCatalog
  notes?: string;           // комментарии тренера/плана
  comments?: string;        // дополнительные комментарии
  sets: ISetPrescription;   // объект с параметрами подходов
  order?: number;           // порядок отображения (0-based); сортируй по этому полю
  count?: number;           // количество повторений (альтернативно)
  weight?: number;          // вес (кг)
  prevWeight?: number;      // предыдущий вес (кг)
}

export interface IDayPlan {
  _id?: Types.ObjectId;     // уникальный ID дня
  dayOfWeek?: number;       // 1..7 (по желанию)
  title?: string;           // например "Upper A"
  exercises: IExercisePrescription[]; // 6-7 упражнений
  plannedDate?: Date;       // если фиксируешь календарные даты
  comments?: string;        // комментарии на весь день
}

export interface IWeekPlan {
  _id?: Types.ObjectId;     // уникальный ID недели
  weekNumber: number;       // 1..N
  days: IDayPlan[];
}

export interface IPhase {
  _id?: Types.ObjectId;     // уникальный ID фазы
  name: string;             // "Гипертрофия", "Сила", и т.п.
  order: number;            // сортировка этапов
  durationWeeks: number;    // для справки
  startDate?: Date;         // если этапы привязаны ко времени
  weeks: IWeekPlan[];       // детальная структура
}

export interface IProgram {
  _id: Types.ObjectId;
  user: Types.ObjectId;     // ref -> User
  title: string;            // "Осенний цикл 2025"
  isActive: boolean;
  phases: IPhase[];
  createdAt: Date;
  updatedAt: Date;
}

const setPrescriptionSchema = new Schema<ISetPrescription>({
  count: { type: Number, required: true },
  reps: Number,
  rpe: Number,
  restSec: Number
}, { _id: false });

const exercisePrescriptionSchema = new Schema<IExercisePrescription>({
  exercise: { type: Schema.Types.ObjectId, ref: 'ExerciseCatalog', required: true },
  notes: String,
  comments: String,
  sets: { type: setPrescriptionSchema, required: true },
  order: Number,
  count: Number,
  weight: Number,
  prevWeight: Number
});

const dayPlanSchema = new Schema<IDayPlan>({
  dayOfWeek: Number,
  title: String,
  plannedDate: Date,
  exercises: { type: [exercisePrescriptionSchema], required: true },
  comments: String
});

const weekPlanSchema = new Schema<IWeekPlan>({
  weekNumber: { type: Number, required: true },
  days: { type: [dayPlanSchema], required: true }
});

const phaseSchema = new Schema<IPhase>({
  name: { type: String, required: true },
  order: { type: Number, required: true },
  durationWeeks: { type: Number, required: true },
  startDate: Date,
  weeks: { type: [weekPlanSchema], required: true }
});

const programSchema = new Schema<IProgram>({
  user: { type: Schema.Types.ObjectId, ref: 'User', index: true, required: true },
  title: { type: String, required: true },
  isActive: { type: Boolean, default: true, index: true },
  phases: { type: [phaseSchema], required: true }
}, { timestamps: true });

export const Program = model<IProgram>('Program', programSchema);

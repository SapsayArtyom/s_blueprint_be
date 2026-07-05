// models/WorkoutLog.ts
import { Schema, model, Types } from 'mongoose';

export interface ISetResult {
  setNumber: number;
  reps: number;
  weight: number;
  rpe?: number;
  restSec?: number;
}

export interface IExerciseResult {
  exercise: Types.ObjectId;     // ref -> ExerciseCatalog
  notes?: string;               // заметки пользователя
  sets: ISetResult[];
}

export interface IWorkoutLog {
  _id: Types.ObjectId;
  user: Types.ObjectId;         // ref -> User
  program?: Types.ObjectId;     // ref -> Program (если шёл по плану)
  phaseName?: string;           // для удобства отображения
  weekNumber?: number;
  dayTitle?: string;
  date: Date;                   // дата выполнения
  results: IExerciseResult[];   // фактические упражнения
  createdAt: Date;
  updatedAt: Date;
}

const setResultSchema = new Schema<ISetResult>({
  setNumber: { type: Number, required: true },
  reps: { type: Number, required: true },
  weight: { type: Number, required: true },
  rpe: Number,
  restSec: Number
}, { _id: false });

const exerciseResultSchema = new Schema<IExerciseResult>({
  exercise: { type: Schema.Types.ObjectId, ref: 'ExerciseCatalog', required: true },
  notes: String,
  sets: { type: [setResultSchema], required: true }
}, { _id: false });

const workoutLogSchema = new Schema<IWorkoutLog>({
  user: { type: Schema.Types.ObjectId, ref: 'User', index: true, required: true },
  program: { type: Schema.Types.ObjectId, ref: 'Program', index: true },
  phaseName: String,
  weekNumber: Number,
  dayTitle: String,
  date: { type: Date, required: true, index: true },
  results: { type: [exerciseResultSchema], required: true }
}, { timestamps: true });

export const WorkoutLog = model<IWorkoutLog>('WorkoutLog', workoutLogSchema);

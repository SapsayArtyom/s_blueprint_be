import { Schema, model, Document } from 'mongoose';

export interface ITrainingProgram extends Document {
  userId: Schema.Types.ObjectId;
  name: string;
  description?: string;
}

const trainingProgramSchema = new Schema<ITrainingProgram>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  description: String
}, { timestamps: true });

export default model<ITrainingProgram>('TrainingProgram', trainingProgramSchema);

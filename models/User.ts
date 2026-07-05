// models/User.ts
import { Schema, model } from 'mongoose';

const userSchema = new Schema({
  googleId: { type: String },
  email: {
    type: String,
    required: true,
    unique: true,
    index: true,
    lowercase: true, // авто-нижний регистр
    trim: true
  },
  name: String,
  avatarUrl: String,
  createdAt: { type: Date, default: Date.now }
});

// уникальный индекс на googleId только если это строка
userSchema.index(
  { googleId: 1 },
  { unique: true, partialFilterExpression: { googleId: { $type: 'string' } } }
);

export const User = model('User', userSchema);

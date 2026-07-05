import { NextFunction, Request, Response } from 'express';
import { ZodObject } from 'zod';

export const validate =
    (schema: ZodObject) => (req: Request, res: Response, next: NextFunction) => {
        try {
            req.body = schema.parse(req.body);
            next();
        } catch (err: any) {
            return res.status(400).json({ message: 'Validation error', issues: err.issues });
        }
    };

export const validateExerciseUpdate = (req: Request, res: Response, next: NextFunction) => {
  const { 
    exerciseId,
    comments,
    weight,
    count
  } = req.body;

  // Проверяем, что передан ID упражнения
  if (!exerciseId || typeof exerciseId !== 'string') {
    return res.status(400).json({ 
      error: 'Exercise ID is required and must be a string' 
    });
  }

  // Проверяем типы обновляемых полей
  if (comments !== undefined && typeof comments !== 'string') {
    return res.status(400).json({ 
      error: 'Comments must be a string' 
    });
  }

  if (weight !== undefined && (typeof weight !== 'number' || weight < 0)) {
    return res.status(400).json({ 
      error: 'Weight must be a non-negative number' 
    });
  }

  if (count !== undefined && (typeof count !== 'number' || count < 0)) {
    return res.status(400).json({ 
      error: 'Count must be a non-negative number' 
    });
  }

  // Проверяем, что хотя бы одно поле для обновления предоставлено
  if (comments === undefined && weight === undefined && count === undefined) {
    return res.status(400).json({ 
      error: 'At least one field (comments, weight, count) must be provided' 
    });
  }

  next();
};

export const validateDayUpdate = (req: Request, res: Response, next: NextFunction) => {
  const dayId = req.params.dayId ?? req.body.dayId;
  const { comments, dayComments } = req.body;
  const resolvedComments = comments ?? dayComments;

  // Проверяем, что передан ID дня
  if (!dayId || typeof dayId !== 'string') {
    return res.status(400).json({
      error: 'Day ID is required and must be a string'
    });
  }

  // Комментарий обязателен для обновления
  if (resolvedComments === undefined) {
    return res.status(400).json({
      error: 'Comments are required'
    });
  }

  if (typeof resolvedComments !== 'string') {
    return res.status(400).json({
      error: 'Comments must be a string'
    });
  }

  req.body.dayId = dayId;
  req.body.comments = resolvedComments;
  next();
};

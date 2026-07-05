import { Request, Response } from 'express';
import { Program } from '../models/Program';

export async function getMyActiveProgram(req: Request, res: Response) {
  const userId = (req as any).user?._id; // passport/JWT кладёт сюда юзера
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const program = await Program.findOne({ user: userId, isActive: true })
    .populate({
      path: 'phases.weeks.days.exercises.exercise',
      select: 'name slug primaryMuscles secondaryMuscles'
    });

  if (!program) return res.status(404).json({ error: 'Program not found' });
  res.json(program);
}

export async function listMyPrograms(req: Request, res: Response) {
  const userId = (req as any).user?._id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const items = await Program.find({ user: userId })
    .select('_id title isActive createdAt updatedAt');
  return res.json(items);
}

export async function updateDayInProgram(req: Request, res: Response) {
  const userId = (req as any).user?._id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const { programId, dayId: dayIdFromParams } = req.params;
  const { dayId: dayIdFromBody, comments } = req.body;
  const dayId = dayIdFromParams ?? dayIdFromBody;

  try {
    const program = await Program.findOne({ _id: programId, user: userId });
    if (!program) {
      return res.status(404).json({ error: 'Program not found' });
    }

    let targetDay: any = null;
    for (const phase of program.phases) {
      for (const week of phase.weeks) {
        targetDay = week.days.find((day: any) => day._id?.toString() === dayId);
        if (targetDay) break;
      }
      if (targetDay) break;
    }

    if (!targetDay) {
      return res.status(404).json({ error: 'Day not found in program' });
    }

    targetDay.comments = comments;
    await program.save();

    const updatedProgram = await Program.findById(programId)
      .populate({
        path: 'phases.weeks.days.exercises.exercise',
        select: 'name slug primaryMuscles secondaryMuscles'
      });

    return res.json(updatedProgram);
  } catch (error) {
    console.error('Error updating day:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export async function updateExerciseInProgram(req: Request, res: Response) {
  const userId = (req as any).user?._id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const { programId } = req.params;
  const { 
    exerciseId,
    comments,
    weight,
    count
  } = req.body;

  try {
    // Находим программу пользователя
    const program = await Program.findOne({ _id: programId, user: userId });
    if (!program) {
      return res.status(404).json({ error: 'Program not found' });
    }

    // Собираем все дни в порядке программы, чтобы найти "следующий день", где встретится то же упражнение
    const allDays: any[] = [];
    for (const phase of program.phases) {
      for (const week of phase.weeks) {
        for (const day of week.days) {
          allDays.push(day);
        }
      }
    }

    // Ищем упражнение по ID во всей программе и запоминаем индекс дня
    let targetExercise: any = null;
    let targetExerciseTypeId: string | null = null;
    let targetDayIndex = -1;
    
    for (let dayIndex = 0; dayIndex < allDays.length; dayIndex++) {
      const day = allDays[dayIndex];
      targetExercise = day.exercises.find((ex: any) => ex._id?.toString() === exerciseId);
      if (targetExercise) {
        targetDayIndex = dayIndex;
        targetExerciseTypeId = targetExercise.exercise?.toString() || null;
        break;
      }
    }

    if (!targetExercise) {
      return res.status(404).json({ error: 'Exercise not found in program' });
    }

    // Обновляем поля упражнения
    if (comments !== undefined) targetExercise.comments = comments;
    if (weight !== undefined) {
      targetExercise.weight = weight;

      // Обновляем prevWeight у этого же типа упражнения в следующем дне, где оно встретится
      if (targetExerciseTypeId && targetDayIndex >= 0) {
        for (let dayIndex = targetDayIndex + 1; dayIndex < allDays.length; dayIndex++) {
          const nextDay = allDays[dayIndex];
          const sameExerciseInDay = nextDay.exercises.filter(
            (ex: any) => ex.exercise?.toString() === targetExerciseTypeId
          );

          if (sameExerciseInDay.length > 0) {
            for (const ex of sameExerciseInDay) {
              ex.prevWeight = weight;
            }
            break;
          }
        }
      }
    }
    if (count !== undefined) targetExercise.count = count;

    // Сохраняем изменения
    await program.save();

    // Возвращаем обновленную программу с populated упражнениями
    const updatedProgram = await Program.findById(programId)
      .populate({
        path: 'phases.weeks.days.exercises.exercise',
        select: 'name slug primaryMuscles secondaryMuscles'
      });

    res.json(updatedProgram);
  } catch (error) {
    console.error('Error updating exercise:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

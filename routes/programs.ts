import { Router } from 'express';
import { getMyActiveProgram, listMyPrograms, updateDayInProgram, updateExerciseInProgram } from '../controllers/programController';
import { requireAuth } from '../middleware/auth';
import { validateDayUpdate, validateExerciseUpdate } from '../middleware/validate';

const router = Router();
router.get('/me', requireAuth, listMyPrograms);
router.get('/me/active', requireAuth, getMyActiveProgram);
router.patch('/:programId/day/:dayId', requireAuth, validateDayUpdate, updateDayInProgram);
router.patch('/:programId/day', requireAuth, validateDayUpdate, updateDayInProgram);
router.patch('/:programId/exercise', requireAuth, validateExerciseUpdate, updateExerciseInProgram);

export default router;

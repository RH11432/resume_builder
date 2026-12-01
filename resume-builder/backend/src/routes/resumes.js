import { Router } from 'express';
import { body } from 'express-validator';
import {
  listResumes,
  getResume,
  createResume,
  updateResume,
  deleteResume,
  duplicateResume,
} from '../controllers/resumeController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/errorHandler.js';

const router = Router();

// Every resume route requires a logged-in user
router.use(protect);

const resumeRules = [
  body('title').optional().isString().isLength({ max: 120 }).withMessage('Title is too long'),
  body('template').optional().isIn(['classic', 'modern']).withMessage('Unknown template'),
  body('skills').optional().isArray().withMessage('Skills must be an array'),
  body('experience').optional().isArray(),
  body('education').optional().isArray(),
  body('projects').optional().isArray(),
];

router.route('/').get(listResumes).post(resumeRules, validate, createResume);

router
  .route('/:id')
  .get(getResume)
  .put(resumeRules, validate, updateResume)
  .delete(deleteResume);

router.post('/:id/duplicate', duplicateResume);

export default router;

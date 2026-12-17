import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { validate } from '../middleware/validate';
import { authenticate, authorize, authorizeStudent } from '../middleware/auth';
import * as resultController from '../controllers/resultController';

const router = Router();

const subjectValidation = [
  body('subjectName').notEmpty().withMessage('Subject name is required').trim(),
  body('subjectCode').notEmpty().withMessage('Subject code is required').trim(),
  body('maxMarks').isInt({ min: 1 }).withMessage('Max marks must be at least 1'),
  body('marksObtained').isInt({ min: 0 }).withMessage('Marks obtained cannot be negative'),
];

const resultCreateValidation = [
  body('student').isMongoId().withMessage('Valid student ID required'),
  body('semester').isInt({ min: 1, max: 8 }).withMessage('Semester must be 1-8'),
  body('academicYear').matches(/^\d{4}-\d{2}$/).withMessage('Academic year must be YYYY-YY format'),
  body('subjects').isArray({ min: 1 }).withMessage('At least one subject required'),
  body('subjects.*.subjectName').notEmpty().withMessage('Subject name is required'),
  body('subjects.*.subjectCode').notEmpty().withMessage('Subject code is required'),
  body('subjects.*.maxMarks').isInt({ min: 1 }).withMessage('Max marks must be at least 1'),
  body('subjects.*.marksObtained').isInt({ min: 0 }).withMessage('Marks obtained cannot be negative'),
];

const resultUpdateValidation = [
  body('student').optional().isMongoId().withMessage('Valid student ID required'),
  body('semester').optional().isInt({ min: 1, max: 8 }).withMessage('Semester must be 1-8'),
  body('academicYear').optional().matches(/^\d{4}-\d{2}$/).withMessage('Academic year must be YYYY-YY format'),
  body('subjects').optional().isArray({ min: 1 }).withMessage('At least one subject required'),
];

const idParamValidation = [param('id').isMongoId().withMessage('Invalid result ID')];
const studentIdParamValidation = [param('studentId').isMongoId().withMessage('Invalid student ID')];

const queryValidation = [
  query('student').optional().isMongoId(),
  query('semester').optional().isInt({ min: 1, max: 8 }),
  query('academicYear').optional().matches(/^\d{4}-\d{2}$/),
  query('status').optional().isIn(['Pass', 'Fail']),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('sort').optional().isString(),
];

// All routes require authentication
router.use(authenticate);

// Stats - admin/faculty only
router.get('/stats', authorize('admin', 'faculty'), resultController.getResultStats);

// List with pagination & filters
router.get('/', queryValidation, validate, resultController.getResults);

// Get results for a specific student
router.get('/student/:studentId', studentIdParamValidation, validate, authorizeStudent, resultController.getResultsByStudent);

// Get single result
router.get('/:id', idParamValidation, validate, resultController.getResult);

// Create result - admin/faculty only
router.post('/', authorize('admin', 'faculty'), resultCreateValidation, validate, resultController.createResult);

// Bulk create - admin only
router.post('/bulk', authorize('admin'), resultController.bulkCreateResults);

// Update result - admin/faculty only
router.put('/:id', authorize('admin', 'faculty'), idParamValidation, resultUpdateValidation, validate, resultController.updateResult);

// Delete result - admin only
router.delete('/:id', authorize('admin'), idParamValidation, validate, resultController.deleteResult);

export default router;
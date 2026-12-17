import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { validate } from '../middleware/validate';
import { authenticate, authorize, authorizeStudent } from '../middleware/auth';
import * as studentController from '../controllers/studentController';

const router = Router();

const studentCreateValidation = [
  body('name').notEmpty().withMessage('Name is required').trim(),
  body('rollNumber').notEmpty().withMessage('Roll number is required').trim(),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('branch').isIn(['CSE', 'ECE', 'ME', 'CE', 'IT', 'EEE']).withMessage('Invalid branch'),
  body('semester').isInt({ min: 1, max: 8 }).withMessage('Semester must be 1-8'),
  body('year').isInt({ min: 1, max: 4 }).withMessage('Year must be 1-4'),
  body('phone').optional().matches(/^[0-9]{10}$/).withMessage('Invalid phone number'),
];

const studentUpdateValidation = [
  body('name').optional().notEmpty().withMessage('Name cannot be empty').trim(),
  body('rollNumber').optional().notEmpty().withMessage('Roll number cannot be empty').trim(),
  body('email').optional().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('branch').optional().isIn(['CSE', 'ECE', 'ME', 'CE', 'IT', 'EEE']).withMessage('Invalid branch'),
  body('semester').optional().isInt({ min: 1, max: 8 }).withMessage('Semester must be 1-8'),
  body('year').optional().isInt({ min: 1, max: 4 }).withMessage('Year must be 1-4'),
  body('phone').optional().matches(/^[0-9]{10}$/).withMessage('Invalid phone number'),
];

const idParamValidation = [param('id').isMongoId().withMessage('Invalid student ID')];

const queryValidation = [
  query('branch').optional().isIn(['CSE', 'ECE', 'ME', 'CE', 'IT', 'EEE']),
  query('semester').optional().isInt({ min: 1, max: 8 }),
  query('year').optional().isInt({ min: 1, max: 4 }),
  query('search').optional().isString().trim(),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('sort').optional().isString(),
];

// All routes require authentication
router.use(authenticate);

// Stats - admin/faculty only
router.get('/stats', authorize('admin', 'faculty'), studentController.getStudentStats);

// List with pagination & filters
router.get('/', queryValidation, validate, studentController.getStudents);

// Get single student
router.get('/:id', idParamValidation, validate, authorizeStudent, studentController.getStudent);

// Create student - admin/faculty only
router.post('/', authorize('admin', 'faculty'), studentCreateValidation, validate, studentController.createStudent);

// Update student - admin/faculty only
router.put('/:id', authorize('admin', 'faculty'), idParamValidation, studentUpdateValidation, validate, studentController.updateStudent);

// Delete student - admin only
router.delete('/:id', authorize('admin'), idParamValidation, validate, studentController.deleteStudent);

export default router;
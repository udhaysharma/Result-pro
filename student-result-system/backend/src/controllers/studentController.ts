import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/apiError';
import { Student } from '../models';
import { z } from 'zod';

const studentCreateSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  rollNumber: z.string().min(1, 'Roll number is required').max(20),
  email: z.string().email('Invalid email'),
  branch: z.enum(['CSE', 'ECE', 'ME', 'CE', 'IT', 'EEE']),
  semester: z.number().int().min(1).max(8),
  year: z.number().int().min(1).max(4),
  phone: z.string().regex(/^[0-9]{10}$/, 'Invalid phone number').optional(),
});

const studentUpdateSchema = studentCreateSchema.partial();

type StudentCreate = z.infer<typeof studentCreateSchema>;
type StudentUpdate = z.infer<typeof studentUpdateSchema>;

export const createStudent = asyncHandler(async (req: Request, res: Response) => {
  const data = studentCreateSchema.parse(req.body) as StudentCreate;

  const existing = await Student.findOne({
    $or: [{ rollNumber: data.rollNumber }, { email: data.email }],
  });
  if (existing) {
    throw ApiError.conflict('Student with this roll number or email already exists');
  }

  const student = await Student.create(data);

  res.status(201).json({
    success: true,
    message: 'Student added successfully',
    data: student,
  });
});

export const getStudents = asyncHandler(async (req: Request, res: Response) => {
  const { branch, semester, year, search, page = '1', limit = '10', sort = '-createdAt' } = req.query;

  const filter: Record<string, any> = {};
  if (branch) filter.branch = branch;
  if (semester) filter.semester = Number(semester);
  if (year) filter.year = Number(year);
  if (search) filter.name = { $regex: search, $options: 'i' };

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(100, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [students, total] = await Promise.all([
    Student.find(filter).sort(sort as string).skip(skip).limit(limitNum),
    Student.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: students,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    },
  });
});

export const getStudent = asyncHandler(async (req: Request, res: Response) => {
  const student = await Student.findById(req.params.id);
  if (!student) {
    throw ApiError.notFound('Student not found');
  }
  res.json({ success: true, data: student });
});

export const updateStudent = asyncHandler(async (req: Request, res: Response) => {
  const data = studentUpdateSchema.parse(req.body) as StudentUpdate;

  // Check for duplicate roll number or email if being updated
  if (data.rollNumber || data.email) {
    const existing = await Student.findOne({
      _id: { $ne: req.params.id },
      $or: [
        ...(data.rollNumber ? [{ rollNumber: data.rollNumber }] : []),
        ...(data.email ? [{ email: data.email }] : []),
      ],
    });
    if (existing) {
      throw ApiError.conflict('Student with this roll number or email already exists');
    }
  }

  const student = await Student.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
  });
  if (!student) {
    throw ApiError.notFound('Student not found');
  }

  res.json({
    success: true,
    message: 'Student updated successfully',
    data: student,
  });
});

export const deleteStudent = asyncHandler(async (req: Request, res: Response) => {
  const student = await Student.findByIdAndDelete(req.params.id);
  if (!student) {
    throw ApiError.notFound('Student not found');
  }

  res.json({ success: true, message: 'Student deleted successfully' });
});

export const getStudentStats = asyncHandler(async (req: Request, res: Response) => {
  const [total, byBranch, bySemester, byYear] = await Promise.all([
    Student.countDocuments(),
    Student.aggregate([
      { $group: { _id: '$branch', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Student.aggregate([
      { $group: { _id: '$semester', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Student.aggregate([
      { $group: { _id: '$year', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
  ]);

  res.json({
    success: true,
    data: { total, byBranch, bySemester, byYear },
  });
});
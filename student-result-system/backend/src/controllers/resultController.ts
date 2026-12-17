import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/apiError';
import { Student, Result, ISubject } from '../models';
import { z } from 'zod';

const subjectSchema = z.object({
  subjectName: z.string().min(1, 'Subject name is required').max(100),
  subjectCode: z.string().min(1, 'Subject code is required').max(20),
  maxMarks: z.number().int().min(1, 'Max marks must be at least 1'),
  marksObtained: z.number().int().min(0, 'Marks obtained cannot be negative'),
});

const resultCreateSchema = z.object({
  student: z.string().min(1, 'Student ID is required'),
  semester: z.number().int().min(1).max(8),
  academicYear: z.string().regex(/^\d{4}-\d{2}$/, 'Academic year must be YYYY-YY format'),
  subjects: z.array(subjectSchema).min(1, 'At least one subject is required'),
});

const resultUpdateSchema = resultCreateSchema.partial();

type ResultCreate = z.infer<typeof resultCreateSchema>;

export const createResult = asyncHandler(async (req: Request, res: Response) => {
  const data = resultCreateSchema.parse(req.body) as ResultCreate;

  // Verify student exists
  const student = await Student.findById(data.student);
  if (!student) {
    throw ApiError.notFound('Student not found');
  }

  // Validate marks
  for (const sub of data.subjects) {
    if (sub.marksObtained > sub.maxMarks) {
      throw ApiError.badRequest(`Marks obtained cannot exceed max marks for ${sub.subjectName}`);
    }
  }

  // Check duplicate
  const existing = await Result.findOne({
    student: data.student,
    semester: data.semester,
    academicYear: data.academicYear,
  });
  if (existing) {
    throw ApiError.conflict('Result for this student, semester and academic year already exists');
  }

  const result = await Result.create(data);
  await result.populate('student', 'name rollNumber branch semester year email phone');

  res.status(201).json({
    success: true,
    message: 'Result added successfully',
    data: result,
  });
});

export const getResults = asyncHandler(async (req: Request, res: Response) => {
  const { student, semester, academicYear, status, page = '1', limit = '10', sort = '-createdAt' } = req.query;

  const filter: Record<string, any> = {};
  if (student) filter.student = student;
  if (semester) filter.semester = Number(semester);
  if (academicYear) filter.academicYear = academicYear;
  if (status) filter.status = status;

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(100, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [results, total] = await Promise.all([
    Result.find(filter)
      .populate('student', 'name rollNumber branch semester year')
      .sort(sort as string)
      .skip(skip)
      .limit(limitNum),
    Result.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: results,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    },
  });
});

export const getResult = asyncHandler(async (req: Request, res: Response) => {
  const result = await Result.findById(req.params.id).populate(
    'student',
    'name rollNumber branch year email phone'
  );
  if (!result) {
    throw ApiError.notFound('Result not found');
  }
  res.json({ success: true, data: result });
});

export const getResultsByStudent = asyncHandler(async (req: Request, res: Response) => {
  const { studentId } = req.params;
  const results = await Result.find({ student: studentId })
    .populate('student', 'name rollNumber branch year')
    .sort({ semester: 1 });

  res.json({ success: true, count: results.length, data: results });
});

export const updateResult = asyncHandler(async (req: Request, res: Response) => {
  const data = resultUpdateSchema.parse(req.body);

  const result = await Result.findById(req.params.id);
  if (!result) {
    throw ApiError.notFound('Result not found');
  }

  // Validate marks if subjects are being updated
  if (data.subjects) {
    for (const sub of data.subjects) {
      if (sub.marksObtained > sub.maxMarks) {
        throw ApiError.badRequest(`Marks obtained cannot exceed max marks for ${sub.subjectName}`);
      }
    }
  }

  Object.assign(result, data);
  await result.save();
  await result.populate('student', 'name rollNumber branch');

  res.json({
    success: true,
    message: 'Result updated successfully',
    data: result,
  });
});

export const deleteResult = asyncHandler(async (req: Request, res: Response) => {
  const result = await Result.findByIdAndDelete(req.params.id);
  if (!result) {
    throw ApiError.notFound('Result not found');
  }
  res.json({ success: true, message: 'Result deleted successfully' });
});

export const getResultStats = asyncHandler(async (req: Request, res: Response) => {
  const [total, passCount, failCount, avgPercentage, bySemester, byBranch] = await Promise.all([
    Result.countDocuments(),
    Result.countDocuments({ status: 'Pass' }),
    Result.countDocuments({ status: 'Fail' }),
    Result.aggregate([
      { $group: { _id: null, avg: { $avg: '$percentage' } } },
    ]),
    Result.aggregate([
      { $group: { _id: '$semester', count: { $sum: 1 }, avgPct: { $avg: '$percentage' } } },
      { $sort: { _id: 1 } },
    ]),
    Result.aggregate([
      {
        $lookup: {
          from: 'students',
          localField: 'student',
          foreignField: '_id',
          as: 'studentInfo',
        },
      },
      { $unwind: '$studentInfo' },
      { $group: { _id: '$studentInfo.branch', count: { $sum: 1 }, avgPct: { $avg: '$percentage' } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      total,
      passCount,
      failCount,
      passRate: total > 0 ? ((passCount / total) * 100).toFixed(1) : 0,
      averagePercentage: avgPercentage[0]?.avg ? avgPercentage[0].avg.toFixed(1) : 0,
      bySemester,
      byBranch,
    },
  });
});

export const bulkCreateResults = asyncHandler(async (req: Request, res: Response) => {
  const results = req.body as ResultCreate[];
  if (!Array.isArray(results) || results.length === 0) {
    throw ApiError.badRequest('Results array is required');
  }

  const created = [];
  const errors: Array<{ index: number; error: string }> = [];

  for (let i = 0; i < results.length; i++) {
    try {
      const data = resultCreateSchema.parse(results[i]);
      const student = await Student.findById(data.student);
      if (!student) {
        errors.push({ index: i, error: 'Student not found' });
        continue;
      }
      const existing = await Result.findOne({
        student: data.student,
        semester: data.semester,
        academicYear: data.academicYear,
      });
      if (existing) {
        errors.push({ index: i, error: 'Result already exists for this semester/year' });
        continue;
      }
      const result = await Result.create(data);
      created.push(result);
    } catch (err) {
      errors.push({ index: i, error: err instanceof Error ? err.message : 'Unknown error' });
    }
  }

  res.status(errors.length === results.length ? 400 : 201).json({
    success: errors.length < results.length,
    message: `Created ${created.length} results, ${errors.length} failed`,
    data: { created, errors },
  });
});
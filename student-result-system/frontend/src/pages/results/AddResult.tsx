import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { useApi } from '../../hooks/useApi';
import { api } from '../../services/api';
import { toast } from 'react-hot-toast';
import { Card, CardHeader, CardTitle, CardContent, Button, Input, Select, Badge, Skeleton } from '../../components/ui';
import { FaArrowLeft, FaSave, FaPlus, FaTrash, FaEye, FaCalculator } from 'react-icons/fa';
import { cn, formatPercentage, formatCGPA, calculateGrade, calculateSubjectStatus } from '../../utils/helpers';
import type { Student, Subject } from '../../types';

const subjectSchema = z.object({
  subjectName: z.string().min(1, 'Subject name is required').max(100),
  subjectCode: z.string().min(1, 'Subject code is required').max(20),
  maxMarks: z.coerce.number().min(1, 'Max marks must be at least 1'),
  marksObtained: z.coerce.number().min(0, 'Marks obtained cannot be negative'),
});

const resultSchema = z.object({
  student: z.string().min(1, 'Student is required'),
  semester: z.coerce.number().min(1, 'Semester is required').max(8),
  academicYear: z.string().regex(/^\d{4}-\d{2}$/, 'Academic year must be YYYY-YY format'),
  subjects: z.array(subjectSchema).min(1, 'At least one subject is required'),
}).refine((data) => {
  return data.subjects.every((sub) => sub.marksObtained <= sub.maxMarks);
}, {
  message: 'Marks obtained cannot exceed max marks for one or more subjects',
  path: ['subjects'],
});

interface SubjectFormData {
  subjectName: string;
  subjectCode: string;
  maxMarks: number;
  marksObtained: number;
}

interface ResultFormData {
  student: string;
  semester: number;
  academicYear: string;
  subjects: SubjectFormData[];
}

const DEFAULT_SUBJECTS: SubjectFormData[] = [
  { subjectName: 'Mathematics', subjectCode: 'MA301', maxMarks: 100, marksObtained: 0 },
  { subjectName: 'Data Structures', subjectCode: 'CS302', maxMarks: 100, marksObtained: 0 },
  { subjectName: 'Operating Systems', subjectCode: 'CS303', maxMarks: 100, marksObtained: 0 },
  { subjectName: 'Computer Networks', subjectCode: 'CS304', maxMarks: 100, marksObtained: 0 },
  { subjectName: 'DBMS', subjectCode: 'CS305', maxMarks: 100, marksObtained: 0 },
];

const EMPTY_SUBJECT: SubjectFormData = { subjectName: '', subjectCode: '', maxMarks: 100, marksObtained: 0 };

export const AddResult: React.FC = () => {
  const navigate = useNavigate();

  const { data: studentsData, loading: studentsLoading, execute: fetchStudents } = useApi(
    () => api.getStudents({ limit: 1000 }),
    { showErrorToast: true }
  );

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ResultFormData>({
    resolver: zodResolver(resultSchema) as any,
    defaultValues: {
      student: '',
      semester: 1,
      academicYear: '',
      subjects: DEFAULT_SUBJECTS,
    },
  });

  const { fields: subjects, append, remove } = useFieldArray({ control, name: 'subjects' });

  const { execute: createResult, loading } = useApi(
    (data) => api.createResult(data),
    {
      showSuccessToast: true,
      successMessage: 'Result added successfully!',
      onSuccess: () => navigate('/results'),
    }
  );

  const watchedSubjects = watch('subjects');

  const totalMax = watchedSubjects?.reduce((sum, sub) => sum + Number(sub.maxMarks || 0), 0) || 0;
  const totalObtained = watchedSubjects?.reduce((sum, sub) => sum + Number(sub.marksObtained || 0), 0) || 0;
  const previewPct = totalMax > 0 ? ((totalObtained / totalMax) * 100) : 0;
  const previewCGPA = totalMax > 0 ? (previewPct / 9.5) : 0;
  const previewStatus = watchedSubjects?.some((sub) => Number(sub.marksObtained) < Number(sub.maxMarks) * 0.4) ? 'Fail' : 'Pass';

  const addSubject = () => append(EMPTY_SUBJECT);

  const removeSubject = (index: number) => {
    if (subjects.length === 1) {
      toast.error('At least one subject is required');
      return;
    }
    remove(index);
  };

  const onSubmit = (data: ResultFormData) => {
    const submitData = {
      ...data,
      subjects: data.subjects.map((s) => ({
        ...s,
        maxMarks: Number(s.maxMarks),
        marksObtained: Number(s.marksObtained),
      })),
    };
    createResult(submitData);
  };

  if (studentsLoading) {
    return <Skeleton variant="card" lines={5} />;
  }

  const students = studentsData || [];

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif font-bold text-3xl text-white flex items-center gap-3">
            <FaCalculator className="text-gold" />
            Add Result
          </h1>
          <p className="text-white/60 mt-1">Enter student marks and grades</p>
        </div>
        <Link to="/results">
          <Button variant="ghost" leftIcon={<FaArrowLeft />}>Back</Button>
        </Link>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FaCalculator className="text-gold" />
              Basic Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Controller
                name="student"
                control={control}
                rules={{ required: 'Student is required' }}
                render={({ field }) => (
                  <Select
                    {...field}
                    label="Student *"
                    options={students.map((s) => ({ value: s._id, label: `${s.name} (${s.rollNumber})` }))}
                    placeholder="Select Student"
                    error={errors.student?.message}
                  />
                )}
              />

              <Controller
                name="semester"
                control={control}
                rules={{ required: 'Semester is required', min: 1, max: 8 }}
                render={({ field }) => (
                  <Select
                    {...field}
                    label="Semester *"
                    options={[{ value: '', label: 'Select Semester' }, ...[1,2,3,4,5,6,7,8].map((s) => ({ value: String(s), label: `Semester ${s}` }))]}
                    placeholder="Select Semester"
                    error={errors.semester?.message}
                  />
                )}
              />

              <Controller
                name="academicYear"
                control={control}
                rules={{ required: 'Academic year is required', pattern: /^\d{4}-\d{2}$/ }}
                render={({ field }) => {
                  const currentYear = new Date().getFullYear();
                  const academicYears = Array.from({ length: 5 }, (_, i) => `${currentYear - i}-${String(currentYear - i + 1).slice(-2)}`);
                  return (
                    <Select
                      {...field}
                      label="Academic Year *"
                      options={[{ value: '', label: 'Select Year' }, ...academicYears.map((y) => ({ value: y, label: y }))]}
                      placeholder="e.g., 2024-25"
                      error={errors.academicYear?.message}
                    />
                  );
                }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Subjects */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FaCalculator className="text-gold" />
                Subjects & Marks
              </CardTitle>
              <Button variant="secondary" size="sm" type="button" leftIcon={<FaPlus />} onClick={addSubject}>
                Add Subject
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {subjects.map((subject, index) => (
              <div key={subject.id} className="border-b border-white/10 last:border-0">
                <div className="grid grid-cols-12 gap-4 py-4 items-end">
                  <div className="col-span-12 md:col-span-4">
                    <Controller
                      name={`subjects.${index}.subjectName`}
                      control={control}
                      rules={{ required: 'Subject name is required' }}
                      render={({ field }) => (
                        <Input
                          {...field}
                          label="Subject Name *"
                          placeholder="e.g., Mathematics"
                          error={errors.subjects?.[index]?.subjectName?.message}
                        />
                      )}
                    />
                  </div>

                  <div className="col-span-12 md:col-span-3">
                    <Controller
                      name={`subjects.${index}.subjectCode`}
                      control={control}
                      rules={{ required: 'Subject code is required' }}
                      render={({ field }) => (
                        <Input
                          {...field}
                          label="Subject Code *"
                          placeholder="e.g., MA301"
                          error={errors.subjects?.[index]?.subjectCode?.message}
                        />
                      )}
                    />
                  </div>

                  <div className="col-span-12 md:col-span-2">
                    <Controller
                      name={`subjects.${index}.maxMarks`}
                      control={control}
                      rules={{ required: 'Max marks required', min: 1 }}
                      render={({ field }) => (
                        <Input
                          {...field}
                          type="number"
                          label="Max Marks *"
                          placeholder="100"
                          error={errors.subjects?.[index]?.maxMarks?.message}
                        />
                      )}
                    />
                  </div>

                  <div className="col-span-12 md:col-span-2">
                    <Controller
                      name={`subjects.${index}.marksObtained`}
                      control={control}
                      rules={{ required: 'Marks obtained required', min: 0 }}
                      render={({ field }) => (
                        <Input
                          {...field}
                          type="number"
                          label="Marks Obtained *"
                          placeholder="0"
                          min={0}
                          max={Number(watch(`subjects.${index}.maxMarks`)) || 100}
                          error={errors.subjects?.[index]?.marksObtained?.message}
                        />
                      )}
                    />
                  </div>

                  <div className="col-span-12 md:col-span-1 flex items-end">
                    <div className="w-full">
                      <label className="block text-xs font-semibold text-white/60 uppercase tracking-wider mb-1.5">Grade</label>
                      <div className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5">
                        <span className={cn('font-bold text-lg', calculateGrade(Number(watch(`subjects.${index}.marksObtained`)) || 0, Number(watch(`subjects.${index}.maxMarks`)) || 100) === 'F' ? 'text-red-400' : 'text-green-400')}>
                          {calculateGrade(Number(watch(`subjects.${index}.marksObtained`)) || 0, Number(watch(`subjects.${index}.maxMarks`)) || 100)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {subjects.length > 1 && (
                    <div className="col-span-12 md:col-span-1 flex items-end justify-end">
                      <Button
                        variant="danger"
                        size="sm"
                        type="button"
                        leftIcon={<FaTrash />}
                        onClick={() => removeSubject(index)}
                        aria-label="Remove subject"
                        className="w-full md:w-auto"
                      >
                        Remove
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {subjects.length === 0 && (
              <div className="text-center py-8 text-white/50">
                <p>No subjects added yet</p>
                <Button type="button" leftIcon={<FaPlus />} onClick={addSubject} className="mt-3">
                  Add First Subject
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Live Preview */}
        <Card className="border-gold/30 bg-gold/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FaEye className="text-gold" />
              Live Preview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <PreviewMetric label="Total Marks" value={totalMax} />
              <PreviewMetric label="Marks Obtained" value={totalObtained} />
              <PreviewMetric
                label="Percentage"
                value={formatPercentage(previewPct)}
                color={previewPct >= 50 ? 'text-green-400' : 'text-red-400'}
              />
              <PreviewMetric label="CGPA" value={formatCGPA(previewCGPA)} />
              <PreviewMetric
                label="Status"
                value={previewStatus}
                color={previewStatus === 'Pass' ? 'text-green-400' : 'text-red-400'}
              />
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Link to="/results">
            <Button variant="secondary" type="button">Cancel</Button>
          </Link>
          <Button type="submit" leftIcon={<FaSave />} loading={loading || isSubmitting}>
            Save Result
          </Button>
        </div>
      </form>
    </div>
  );
};

function PreviewMetric({ label, value, color = 'text-gold' }: { label: string; value: string | number; color?: string }) {
  return (
    <div className="bg-white/5 rounded-lg p-4 text-center">
      <p className="text-xs font-semibold text-white/60 uppercase tracking-wider mb-1">{label}</p>
      <p className={cn('font-serif font-bold text-2xl', color)}>{value}</p>
    </div>
  );
}
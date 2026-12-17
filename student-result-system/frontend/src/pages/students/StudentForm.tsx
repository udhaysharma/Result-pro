import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useApi } from '../../hooks/useApi';
import { api } from '../../services/api';
import { toast } from 'react-hot-toast';
import { Card, CardHeader, CardTitle, CardContent, Button, Input, Select } from '../../components/ui';
import { FaArrowLeft, FaSave, FaUserPlus, FaUserEdit } from 'react-icons/fa';
import type { Student } from '../../types';

const studentSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  rollNumber: z.string().min(1, 'Roll number is required').max(20),
  email: z.string().email('Invalid email address'),
  branch: z.enum(['CSE', 'ECE', 'ME', 'CE', 'IT', 'EEE']),
  semester: z.coerce.number().min(1, 'Semester must be at least 1').max(8, 'Semester cannot exceed 8'),
  year: z.coerce.number().min(1, 'Year must be at least 1').max(4, 'Year cannot exceed 4'),
  phone: z.string().regex(/^[0-9]{10}$/, 'Must be 10 digits').optional().or(z.literal('')),
});

interface StudentFormData {
  name: string;
  rollNumber: string;
  email: string;
  branch: 'CSE' | 'ECE' | 'ME' | 'CE' | 'IT' | 'EEE';
  semester: number;
  year: number;
  phone?: string;
}

const BRANCHES = ['CSE', 'ECE', 'ME', 'CE', 'IT', 'EEE'] as const;
const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];
const YEARS = [1, 2, 3, 4];

interface StudentFormProps {
  initialData?: Student;
  isEditing: boolean;
}

export const StudentForm: React.FC<StudentFormProps> = ({ initialData, isEditing }) => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StudentFormData>({
    resolver: zodResolver(studentSchema) as any,
    defaultValues: {
      name: '',
      rollNumber: '',
      email: '',
      branch: 'CSE' as const,
      semester: 1,
      year: 1,
      phone: '',
    },
  });

  const { execute: submitForm, loading } = useApi(
    isEditing ? (data) => api.updateStudent(id!, data) : api.createStudent,
    {
      showSuccessToast: true,
      successMessage: isEditing ? 'Student updated successfully!' : 'Student added successfully!',
      onSuccess: () => navigate('/students'),
    }
  );

  useEffect(() => {
    if (isEditing && initialData) {
      reset({
        name: initialData.name,
        rollNumber: initialData.rollNumber,
        email: initialData.email,
        branch: initialData.branch,
        semester: initialData.semester,
        year: initialData.year,
        phone: initialData.phone || '',
      });
    }
  }, [isEditing, initialData, reset]);

  const onSubmit = (data: StudentFormData) => {
    const submitData = {
      ...data,
      semester: Number(data.semester),
      year: Number(data.year),
      phone: data.phone || undefined,
    };
    submitForm(submitData);
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif font-bold text-3xl text-white flex items-center gap-3">
            {isEditing ? (
              <>
                <FaUserEdit className="text-gold" />
                Edit Student
              </>
            ) : (
              <>
                <FaUserPlus className="text-gold" />
                Add Student
              </>
            )}
          </h1>
          <p className="text-white/60 mt-1">{isEditing ? 'Update student information' : 'Create a new student record'}</p>
        </div>
        <Link to="/students">
          <Button variant="ghost" leftIcon={<FaArrowLeft />}>Back</Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                {...register('name')}
                label="Full Name *"
                placeholder="John Doe"
                error={errors.name?.message}
                leftIcon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>}
              />

              <Input
                {...register('rollNumber')}
                label="Roll Number *"
                placeholder="CSE2024001"
                error={errors.rollNumber?.message}
                leftIcon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                {...register('email')}
                type="email"
                label="Email Address *"
                placeholder="student@college.edu"
                error={errors.email?.message}
                leftIcon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>}
              />

              <Input
                {...register('phone')}
                label="Phone Number"
                placeholder="10-digit mobile number"
                error={errors.phone?.message}
                leftIcon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Select
                {...register('branch')}
                label="Branch *"
                options={BRANCHES.map((b) => ({ value: b, label: b }))}
                placeholder="Select Branch"
                error={errors.branch?.message}
              />

              <Select
                {...register('semester')}
                label="Semester *"
                options={SEMESTERS.map((s) => ({ value: String(s), label: `Semester ${s}` }))}
                placeholder="Select Semester"
                error={errors.semester?.message}
              />

              <Select
                {...register('year')}
                label="Year *"
                options={YEARS.map((y) => ({ value: String(y), label: `Year ${y}` }))}
                placeholder="Select Year"
                error={errors.year?.message}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
              <Link to="/students">
                <Button variant="secondary" type="button">Cancel</Button>
              </Link>
              <Button type="submit" leftIcon={<FaSave />} loading={loading || isSubmitting}>
                {isEditing ? 'Update Student' : 'Save Student'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
export interface Student {
  _id: string;
  name: string;
  rollNumber: string;
  email: string;
  branch: 'CSE' | 'ECE' | 'ME' | 'CE' | 'IT' | 'EEE';
  semester: number;
  year: number;
  phone?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Subject {
  subjectName: string;
  subjectCode: string;
  maxMarks: number;
  marksObtained: number;
  grade: Grade;
}

export type Grade = 'O' | 'A+' | 'A' | 'B+' | 'B' | 'C' | 'F';
export type Status = 'Pass' | 'Fail';

export interface Result {
  _id: string;
  student: Student;
  semester: number;
  academicYear: string;
  subjects: Subject[];
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  cgpa: number;
  status: Status;
  remarks: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ApiError {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'faculty' | 'student';
  studentId?: Student;
  isActive: boolean;
  lastLogin?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    accessToken: string;
    refreshToken: string;
  };
}

export interface DashboardStats {
  totalStudents: number;
  totalResults: number;
  passCount: number;
  failCount: number;
  averagePercentage: number;
  passRate: number;
}

export const BRANCHES = ['CSE', 'ECE', 'ME', 'CE', 'IT', 'EEE'] as const;
export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
export const YEARS = [1, 2, 3, 4] as const;
export const GRADES: Grade[] = ['O', 'A+', 'A', 'B+', 'B', 'C', 'F'];
export const ACADEMIC_YEAR_REGEX = /^\d{4}-\d{2}$/;
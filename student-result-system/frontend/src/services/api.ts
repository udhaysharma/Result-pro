import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import type { PaginatedResponse, Student, Result, AuthResponse, User, DashboardStats } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

class ApiClient {
  private client: AxiosInstance;
  private refreshPromise: Promise<string> | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: { 'Content-Type': 'application/json' },
      withCredentials: true,
    });

    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('accessToken');
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const newToken = await this.refreshToken();
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
            }
            return this.client(originalRequest);
          } catch {
            this.clearAuth();
            window.location.href = '/login';
            return Promise.reject(error);
          }
        }

        return Promise.reject(error);
      }
    );
  }

  private async refreshToken(): Promise<string> {
    if (this.refreshPromise) return this.refreshPromise;

    this.refreshPromise = (async () => {
      const response = await axios.post<{ success: boolean; data: { accessToken: string } }>(
        `${API_BASE_URL}/auth/refresh`,
        {},
        { withCredentials: true }
      );
      const token = response.data.data.accessToken;
      localStorage.setItem('accessToken', token);
      return token;
    })();

    try {
      return await this.refreshPromise;
    } finally {
      this.refreshPromise = null;
    }
  }

  private clearAuth(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
  }

  // Auth
  async register(data: { name: string; email: string; password: string; role?: string }): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>('/auth/register', data);
    this.setAuth(response.data.data);
    return response.data;
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>('/auth/login', { email, password });
    this.setAuth(response.data.data);
    return response.data;
  }

  async logout(): Promise<void> {
    await this.client.post('/auth/logout');
    this.clearAuth();
  }

  async getMe(): Promise<{ success: boolean; data: { user: User } }> {
    return this.client.get('/auth/me');
  }

  async refresh(): Promise<{ success: boolean; data: { accessToken: string; refreshToken: string } }> {
    return this.client.post('/auth/refresh');
  }

  private setAuth(data: AuthResponse['data']): void {
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('user', JSON.stringify(data.user));
  }

  // Students
  async getStudents(params?: {
    branch?: string;
    semester?: number;
    year?: number;
    search?: string;
    page?: number;
    limit?: number;
    sort?: string;
  }): Promise<PaginatedResponse<Student>> {
    const response = await this.client.get<PaginatedResponse<Student>>('/students', { params });
    return response.data;
  }

  async getStudent(id: string): Promise<{ success: boolean; data: Student }> {
    const response = await this.client.get<{ success: boolean; data: Student }>(`/students/${id}`);
    return response.data;
  }

  async createStudent(data: Partial<Student>): Promise<{ success: boolean; message: string; data: Student }> {
    const response = await this.client.post('/students', data);
    return response.data;
  }

  async updateStudent(id: string, data: Partial<Student>): Promise<{ success: boolean; message: string; data: Student }> {
    const response = await this.client.put(`/students/${id}`, data);
    return response.data;
  }

  async deleteStudent(id: string): Promise<{ success: boolean; message: string }> {
    const response = await this.client.delete(`/students/${id}`);
    return response.data;
  }

  async getStudentStats(): Promise<{ success: boolean; data: DashboardStats }> {
    const response = await this.client.get('/students/stats');
    return response.data;
  }

  // Results
  async getResults(params?: {
    student?: string;
    semester?: number;
    academicYear?: string;
    status?: string;
    page?: number;
    limit?: number;
    sort?: string;
  }): Promise<PaginatedResponse<Result>> {
    const response = await this.client.get<PaginatedResponse<Result>>('/results', { params });
    return response.data;
  }

  async getResult(id: string): Promise<{ success: boolean; data: Result }> {
    const response = await this.client.get<{ success: boolean; data: Result }>(`/results/${id}`);
    return response.data;
  }

  async getResultsByStudent(studentId: string): Promise<{ success: boolean; data: Result[] }> {
    const response = await this.client.get<{ success: boolean; count: number; data: Result[] }>(`/results/student/${studentId}`);
    return { success: response.data.success, data: response.data.data };
  }

  async createResult(data: {
    student: string;
    semester: number;
    academicYear: string;
    subjects: Array<{
      subjectName: string;
      subjectCode: string;
      maxMarks: number;
      marksObtained: number;
    }>;
  }): Promise<{ success: boolean; message: string; data: Result }> {
    const response = await this.client.post('/results', data);
    return response.data;
  }

  async updateResult(id: string, data: Partial<Result>): Promise<{ success: boolean; message: string; data: Result }> {
    const response = await this.client.put(`/results/${id}`, data);
    return response.data;
  }

  async deleteResult(id: string): Promise<{ success: boolean; message: string }> {
    const response = await this.client.delete(`/results/${id}`);
    return response.data;
  }

  async getResultStats(): Promise<{ success: boolean; data: DashboardStats }> {
    const response = await this.client.get('/results/stats');
    return response.data;
  }

  async bulkCreateResults(results: Array<{
    student: string;
    semester: number;
    academicYear: string;
    subjects: Array<{
      subjectName: string;
      subjectCode: string;
      maxMarks: number;
      marksObtained: number;
    }>;
  }>): Promise<{ success: boolean; message: string; data: { created: Result[]; errors: Array<{ index: number; error: string }> } }> {
    const response = await this.client.post('/results/bulk', results);
    return response.data;
  }
}

export const api = new ApiClient();
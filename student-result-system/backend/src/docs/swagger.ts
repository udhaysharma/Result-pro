import swaggerJsdoc from 'swagger-jsdoc';
import { config } from '../config';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Student Result Management System API',
      version: '2.0.0',
      description: 'API documentation for the Student Result Management System',
      contact: {
        name: 'API Support',
        email: 'support@example.com',
      },
    },
    servers: [
      {
        url: `http://localhost:${config.port}/api`,
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'accessToken',
        },
      },
      schemas: {
        Student: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: { type: 'string' },
            rollNumber: { type: 'string' },
            email: { type: 'string' },
            branch: { type: 'string', enum: ['CSE', 'ECE', 'ME', 'CE', 'IT', 'EEE'] },
            semester: { type: 'integer', minimum: 1, maximum: 8 },
            year: { type: 'integer', minimum: 1, maximum: 4 },
            phone: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        Subject: {
          type: 'object',
          properties: {
            subjectName: { type: 'string' },
            subjectCode: { type: 'string' },
            maxMarks: { type: 'integer', minimum: 1 },
            marksObtained: { type: 'integer', minimum: 0 },
            grade: { type: 'string', enum: ['O', 'A+', 'A', 'B+', 'B', 'C', 'F'] },
          },
        },
        Result: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            student: { $ref: '#/components/schemas/Student' },
            semester: { type: 'integer', minimum: 1, maximum: 8 },
            academicYear: { type: 'string', pattern: '^\\d{4}-\\d{2}$' },
            subjects: { type: 'array', items: { $ref: '#/components/schemas/Subject' } },
            totalMarks: { type: 'integer' },
            obtainedMarks: { type: 'integer' },
            percentage: { type: 'number', format: 'float' },
            cgpa: { type: 'number', format: 'float' },
            status: { type: 'string', enum: ['Pass', 'Fail'] },
            remarks: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: { type: 'string' },
            email: { type: 'string' },
            role: { type: 'string', enum: ['admin', 'faculty', 'student'] },
            studentId: { type: 'string' },
            isActive: { type: 'boolean' },
            lastLogin: { type: 'string', format: 'date-time' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: {
              type: 'object',
              properties: {
                user: { $ref: '#/components/schemas/User' },
                accessToken: { type: 'string' },
                refreshToken: { type: 'string' },
              },
            },
          },
        },
        PaginatedResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: { type: 'array', items: {} },
            pagination: {
              type: 'object',
              properties: {
                page: { type: 'integer' },
                limit: { type: 'integer' },
                total: { type: 'integer' },
                pages: { type: 'integer' },
              },
            },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
            errors: { type: 'object' },
          },
        },
      },
    },
    security: [
      { bearerAuth: [] },
      { cookieAuth: [] },
    ],
    tags: [
      { name: 'Health', description: 'Health check endpoints' },
      { name: 'Authentication', description: 'Auth endpoints' },
      { name: 'Students', description: 'Student management' },
      { name: 'Results', description: 'Result management' },
    ],
  },
  apis: ['./src/routes/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
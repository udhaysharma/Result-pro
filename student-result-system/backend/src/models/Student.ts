import mongoose, { Document, Schema } from 'mongoose';

export interface IStudent extends Document {
  name: string;
  rollNumber: string;
  email: string;
  branch: 'CSE' | 'ECE' | 'ME' | 'CE' | 'IT' | 'EEE';
  semester: number;
  year: number;
  phone?: string;
  createdAt: Date;
  updatedAt: Date;
}

const studentSchema = new Schema<IStudent>(
  {
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    rollNumber: {
      type: String,
      required: [true, 'Roll number is required'],
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: [20, 'Roll number cannot exceed 20 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    branch: {
      type: String,
      required: [true, 'Branch is required'],
      enum: {
        values: ['CSE', 'ECE', 'ME', 'CE', 'IT', 'EEE'],
        message: 'Invalid branch',
      },
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Semester must be at least 1'],
      max: [8, 'Semester cannot exceed 8'],
    },
    year: {
      type: Number,
      required: [true, 'Year is required'],
      min: [1, 'Year must be at least 1'],
      max: [4, 'Year cannot exceed 4'],
    },
    phone: {
      type: String,
      trim: true,
      match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number'],
    },
  },
  { timestamps: true }
);

// Indexes for query performance
studentSchema.index({ branch: 1, semester: 1 });
studentSchema.index({ name: 'text' });
studentSchema.index({ createdAt: -1 });

// Virtual for student's results (populated)
studentSchema.virtual('results', {
  ref: 'Result',
  localField: '_id',
  foreignField: 'student',
});

studentSchema.set('toJSON', { virtuals: true });
studentSchema.set('toObject', { virtuals: true });

export const Student = mongoose.model<IStudent>('Student', studentSchema);
export default Student;
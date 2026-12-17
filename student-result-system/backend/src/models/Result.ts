import mongoose, { Document, Schema, Types } from 'mongoose';
import { Student, IStudent } from './Student';

export type Grade = 'O' | 'A+' | 'A' | 'B+' | 'B' | 'C' | 'F';
export type Status = 'Pass' | 'Fail';

export interface ISubject extends Document {
  subjectName: string;
  subjectCode: string;
  maxMarks: number;
  marksObtained: number;
  grade: Grade;
}

export interface IResult extends Document {
  student: Types.ObjectId | IStudent;
  semester: number;
  academicYear: string;
  subjects: ISubject[];
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  cgpa: number;
  status: Status;
  remarks: string;
  createdAt: Date;
  updatedAt: Date;
}

const subjectSchema = new Schema<ISubject>(
  {
    subjectName: { type: String, required: true, trim: true },
    subjectCode: { type: String, required: true, trim: true, uppercase: true },
    maxMarks: { type: Number, required: true, min: 0 },
    marksObtained: { type: Number, required: true, min: 0 },
    grade: { type: String },
  },
  { _id: false }
);

// Auto-calculate grade before saving
subjectSchema.pre('save', function (next) {
  const pct = (this.marksObtained / this.maxMarks) * 100;
  if (pct >= 90) this.grade = 'O';
  else if (pct >= 80) this.grade = 'A+';
  else if (pct >= 70) this.grade = 'A';
  else if (pct >= 60) this.grade = 'B+';
  else if (pct >= 50) this.grade = 'B';
  else if (pct >= 40) this.grade = 'C';
  else this.grade = 'F';
  next();
});

const resultSchema = new Schema<IResult>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student reference is required'],
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: 1,
      max: 8,
    },
    academicYear: {
      type: String,
      required: [true, 'Academic year is required'],
      trim: true,
      match: [/^\d{4}-\d{2}$/, 'Academic year must be in format YYYY-YY (e.g., 2024-25)'],
    },
    subjects: {
      type: [subjectSchema],
      validate: {
        validator: (v: ISubject[]) => v.length > 0,
        message: 'At least one subject is required',
      },
    },
    totalMarks: { type: Number },
    obtainedMarks: { type: Number },
    percentage: { type: Number },
    cgpa: { type: Number },
    status: { type: String, enum: ['Pass', 'Fail'], default: 'Pass' },
    remarks: { type: String, trim: true },
  },
  { timestamps: true }
);

// Indexes for query performance
resultSchema.index({ student: 1, semester: 1, academicYear: 1 }, { unique: true });
resultSchema.index({ student: 1, createdAt: -1 });
resultSchema.index({ semester: 1, academicYear: 1 });
resultSchema.index({ status: 1 });
resultSchema.index({ percentage: -1 });

// Auto-calculate totals, CGPA, status & remarks before saving
resultSchema.pre('save', function (next) {
  if (this.subjects && this.subjects.length > 0) {
    this.totalMarks = this.subjects.reduce((sum, sub) => sum + sub.maxMarks, 0);
    this.obtainedMarks = this.subjects.reduce((sum, sub) => sum + sub.marksObtained, 0);
    this.percentage = parseFloat(((this.obtainedMarks / this.totalMarks) * 100).toFixed(2));
    this.cgpa = parseFloat((this.percentage / 9.5).toFixed(2));

    const hasFail = this.subjects.some(
      (sub) => sub.marksObtained < sub.maxMarks * 0.4
    );
    this.status = hasFail ? 'Fail' : 'Pass';

    if (this.percentage >= 75) this.remarks = 'Distinction';
    else if (this.percentage >= 60) this.remarks = 'First Class';
    else if (this.percentage >= 50) this.remarks = 'Second Class';
    else if (this.percentage >= 40) this.remarks = 'Pass Class';
    else this.remarks = 'Fail';
  }
  next();
});

// Populate student by default
resultSchema.pre(/^find/, function (next) {
  (this as mongoose.Query<any, any>).populate({ path: 'student', select: 'name rollNumber branch semester year email phone' });
  next();
});

export const Result = mongoose.model<IResult>('Result', resultSchema);
export default Result;
const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  subjectName: { type: String, required: true, trim: true },
  subjectCode: { type: String, required: true, trim: true, uppercase: true },
  maxMarks:    { type: Number, required: true, min: 0 },
  marksObtained: { type: Number, required: true, min: 0 },
  grade: { type: String },
});

// Auto-calculate grade before saving
subjectSchema.pre('save', function (next) {
  const pct = (this.marksObtained / this.maxMarks) * 100;
  if (pct >= 90)      this.grade = 'O';
  else if (pct >= 80) this.grade = 'A+';
  else if (pct >= 70) this.grade = 'A';
  else if (pct >= 60) this.grade = 'B+';
  else if (pct >= 50) this.grade = 'B';
  else if (pct >= 40) this.grade = 'C';
  else                this.grade = 'F';
  next();
});

const resultSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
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
    },
    subjects: {
      type: [subjectSchema],
      validate: {
        validator: (v) => v.length > 0,
        message: 'At least one subject is required',
      },
    },
    totalMarks:    { type: Number },
    obtainedMarks: { type: Number },
    percentage:    { type: Number },
    cgpa:          { type: Number },
    status:        { type: String, enum: ['Pass', 'Fail'], default: 'Pass' },
    remarks:       { type: String, trim: true },
  },
  { timestamps: true }
);

// Auto-calculate totals & CGPA before saving
resultSchema.pre('save', function (next) {
  if (this.subjects && this.subjects.length > 0) {
    this.totalMarks    = this.subjects.reduce((s, sub) => s + sub.maxMarks, 0);
    this.obtainedMarks = this.subjects.reduce((s, sub) => s + sub.marksObtained, 0);
    this.percentage    = parseFloat(((this.obtainedMarks / this.totalMarks) * 100).toFixed(2));
    this.cgpa          = parseFloat((this.percentage / 9.5).toFixed(2));

    const hasFail = this.subjects.some(
      (sub) => sub.marksObtained < sub.maxMarks * 0.4
    );
    this.status = hasFail ? 'Fail' : 'Pass';

    if (this.percentage >= 75)      this.remarks = 'Distinction';
    else if (this.percentage >= 60) this.remarks = 'First Class';
    else if (this.percentage >= 50) this.remarks = 'Second Class';
    else if (this.percentage >= 40) this.remarks = 'Pass Class';
    else                            this.remarks = 'Fail';
  }
  next();
});

module.exports = mongoose.model('Result', resultSchema);

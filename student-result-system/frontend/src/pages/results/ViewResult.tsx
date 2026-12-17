import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApi } from '../../hooks/useApi';
import { api } from '../../services/api';
import { toast } from 'react-hot-toast';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Skeleton } from '../../components/ui';
import { FaArrowLeft, FaPrint, FaGraduationCap, FaBuilding, FaCalendar, FaFileAlt, FaCheckCircle, FaTimesCircle, FaEnvelope, FaPhone } from 'react-icons/fa';
import { cn, formatPercentage, formatCGPA, formatDate, getBranchColor, calculateSubjectStatus } from '../../utils/helpers';
import type { Result, Student } from '../../types';

export const ViewResult: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [printMode, setPrintMode] = useState(false);

  const { data, loading, execute: fetchResult } = useApi<Result>(
    () => api.getResult(id!),
    { showErrorToast: true }
  );

  useEffect(() => {
    fetchResult();
  }, [fetchResult, id]);

  const result = data;
  const student = result?.student;

  const gradeColor = (grade: string) => {
    if (grade === 'O' || grade === 'A+') return 'text-green-400 bg-green-400/10';
    if (grade === 'F') return 'text-red-400 bg-red-400/10';
    return 'text-yellow-400 bg-yellow-400/10';
  };

  if (loading) {
    return <Skeleton variant="card" lines={6} />;
  }

  if (!result || !student) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12 animate-fade-in">
        <FaFileAlt className="text-4xl text-white/20 mx-auto mb-3" />
        <h2 className="font-serif font-bold text-2xl text-white mb-2">Result Not Found</h2>
        <p className="text-white/60 mb-6">The requested result could not be found.</p>
        <Link to="/results">
          <Button leftIcon={<FaArrowLeft />}>Back to Results</Button>
        </Link>
      </div>
    );
  }

  const handlePrint = () => {
    setPrintMode(true);
    setTimeout(() => {
      window.print();
      setPrintMode(false);
    }, 100);
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      {!printMode && (
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-serif font-bold text-3xl text-white">Result Card</h1>
            <p className="text-white/60 mt-1">View and print student result</p>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" leftIcon={<FaPrint />} onClick={handlePrint}>
              Print
            </Button>
            <Link to="/results">
              <Button variant="ghost" leftIcon={<FaArrowLeft />}>Back</Button>
            </Link>
          </div>
        </div>
      )}

      {/* Result Card - Printable */}
      <div className="bg-white text-navy rounded-xl shadow-2xl overflow-hidden" style={{ maxWidth: '800px', margin: '0 auto' }}>
        {/* Header */}
        <div className="bg-gradient-to-r from-navy to-navy-mid text-white p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-gold flex items-center justify-center">
                <FaGraduationCap className="text-navy text-2xl" />
              </div>
              <div>
                <p className="text-gold font-semibold uppercase tracking-wider text-sm">Student Result Card</p>
                <h2 className="font-serif font-bold text-2xl md:text-3xl">{student.name}</h2>
              </div>
            </div>
            <div className="text-right md:text-left">
              <p className="text-gold font-serif font-bold text-4xl md:text-5xl">{result.percentage.toFixed(1)}%</p>
              <p className="text-white/70 text-sm">Overall Percentage</p>
            </div>
          </div>
        </div>

        {/* Student Info */}
        <div className="p-6 md:p-8 border-b border-gray-200">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <InfoItem icon={<FaBuilding className="text-gold" />} label="Branch" value={<Badge className={getBranchColor(student.branch).replace('text-', 'text-').replace('bg-', 'bg-')}>{student.branch}</Badge>} />
            <InfoItem icon={<FaCalendar className="text-gold" />} label="Semester" value={`Sem ${result.semester}`} />
            <InfoItem icon={<FaCalendar className="text-gold" />} label="Acad. Year" value={result.academicYear} />
            <InfoItem icon={<FaFileAlt className="text-gold" />} label="Roll No." value={<code className="font-mono text-gold">{student.rollNumber}</code>} />
          </div>
          {student.email && (
            <div className="mt-4 flex items-center gap-3 text-gray-600">
              <FaEnvelope className="text-gold" />
              <span>{student.email}</span>
              {student.phone && (
                <>
                  <span className="mx-2">|</span>
                  <FaPhone className="text-gold" />
                  <span>{student.phone}</span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Subject-wise Marks */}
        <div className="p-6 md:p-8">
          <h3 className="font-serif font-bold text-xl text-navy mb-4 flex items-center gap-2">
            <FaFileAlt className="text-gold" />
            Subject-wise Marks
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-navy text-white">
                  <th className="px-4 py-3 text-left text-sm font-semibold uppercase tracking-wider">#</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold uppercase tracking-wider">Subject Name</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold uppercase tracking-wider">Subject Code</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold uppercase tracking-wider">Max Marks</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold uppercase tracking-wider">Obtained</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold uppercase tracking-wider">%</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold uppercase tracking-wider">Grade</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody>
                {result.subjects.map((sub, i) => {
                  const subPct = ((sub.marksObtained / sub.maxMarks) * 100).toFixed(1);
                  const passed = sub.marksObtained >= sub.maxMarks * 0.4;
                  return (
                    <tr key={i} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 text-gray-500">{i + 1}</td>
                      <td className="px-4 py-3 font-medium text-navy">{sub.subjectName}</td>
                      <td className="px-4 py-3 font-mono text-gold">{sub.subjectCode}</td>
                      <td className="px-4 py-3 text-right text-navy">{sub.maxMarks}</td>
                      <td className="px-4 py-3 text-right font-semibold text-navy">{sub.marksObtained}</td>
                      <td className="px-4 py-3 text-right text-navy">{subPct}%</td>
                      <td className="px-4 py-3 text-center">
                        <span className={cn('inline-block px-3 py-1 rounded-full text-xs font-bold', gradeColor(sub.grade))}>
                          {sub.grade}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={cn('inline-block px-3 py-1 rounded-full text-xs font-bold', passed ? 'text-green-700 bg-green-100' : 'text-red-700 bg-red-100')}>
                          {passed ? 'Pass' : 'Fail'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Summary */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4">
            <SummaryBox label="Total Marks" value={result.totalMarks} />
            <SummaryBox label="Obtained" value={result.obtainedMarks} />
            <SummaryBox label="Percentage" value={formatPercentage(result.percentage)} color="text-green-600" />
            <SummaryBox label="CGPA" value={formatCGPA(result.cgpa)} />
            <SummaryBox label="Status" value={result.status} color={result.status === 'Pass' ? 'text-green-600' : 'text-red-600'} />
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 border-t border-gray-200 p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="text-sm text-gray-600">
              <p className="font-semibold text-navy mb-1">Grading Scale:</p>
              <p>O (&ge;90%) | A+ (&ge;80%) | A (&ge;70%) | B+ (&ge;60%) | B (&ge;50%) | C (&ge;40%) | F (&lt;40%)</p>
              <p className="mt-1">CGPA = Percentage ÷ 9.5 | Pass: ≥40% in each subject</p>
            </div>
            <div className="text-sm text-gray-500">
              Generated on {formatDate(new Date().toISOString())} | ResultPro Student Result Management System
            </div>
          </div>
        </div>
      </div>

      {/* Print notice */}
      {!printMode && (
        <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg text-yellow-300 text-sm">
          <p className="flex items-center gap-2">
            <FaPrint className="w-4 h-4" />
            Use the <strong>Print</strong> button above to save as PDF or print a physical copy.
          </p>
        </div>
      )}
    </div>
  );
};

function InfoItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-1 text-sm text-gray-500">
        {icon}
        <span>{label}</span>
      </div>
      <div className="text-navy font-medium">{value}</div>
    </div>
  );
}

function SummaryBox({ label, value, color = 'text-navy' }: { label: string; value: string | number; color?: string }) {
  return (
    <div className="bg-gray-50 rounded-lg p-4 text-center">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">{label}</p>
      <p className={cn('font-serif font-bold text-2xl', color)}>{value}</p>
    </div>
  );
}
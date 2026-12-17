import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApi } from '../../hooks/useApi';
import { api } from '../../services/api';
import { toast } from 'react-hot-toast';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Skeleton } from '../../components/ui';
import { FaArrowLeft, FaEdit, FaGraduationCap, FaEnvelope, FaPhone, FaBuilding, FaIdCard } from 'react-icons/fa';
import { cn, formatDate, getBranchColor } from '../../utils/helpers';
import type { Student, Result } from '../../types';

const RollIcon = () => (
  <svg className="w-5 h-5 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

export const StudentDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const { data: studentData, loading: studentLoading, execute: fetchStudent } = useApi<Student>(
    () => api.getStudent(id!),
    { showErrorToast: true }
  );

  const { data: resultsData, loading: resultsLoading, execute: fetchResults } = useApi<Result[]>(
    () => api.getResultsByStudent(id!),
    { showErrorToast: true }
  );

  useEffect(() => {
    fetchStudent();
    fetchResults();
  }, [fetchStudent, fetchResults, id]);

  const student = studentData;
  const results = resultsData || [];

  if (studentLoading) {
    return <Skeleton variant="card" lines={4} />;
  }

  if (!student) {
    return (
      <div className="text-center py-12">
        <FaGraduationCap className="text-4xl text-white/20 mx-auto mb-3" />
        <p className="text-white/60">Student not found</p>
        <Link to="/students" className="mt-4 inline-block">
          <Button leftIcon={<FaArrowLeft />}>Back to Students</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif font-bold text-3xl text-white">{student.name}</h1>
          <p className="text-white/60 mt-1">Student Details & Results</p>
        </div>
        <div className="flex gap-3">
          <Link to={`/students/${student._id}/edit`}>
            <Button variant="secondary" leftIcon={<FaEdit />}>Edit</Button>
          </Link>
          <Link to="/students">
            <Button variant="ghost" leftIcon={<FaArrowLeft />}>Back</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Student Info Card */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FaGraduationCap className="text-gold" />
              Student Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-white/5 rounded-lg">
              <div className="w-16 h-16 rounded-xl bg-gold/20 flex items-center justify-center">
                <FaGraduationCap className="text-gold text-2xl" />
              </div>
              <div>
                <p className="font-semibold text-white">{student.name}</p>
                <p className="text-sm text-white/50">{student.email}</p>
              </div>
            </div>

            <div className="space-y-3">
              <InfoRow icon={<FaBuilding className="text-gold" />} label="Branch" value={<Badge className={getBranchColor(student.branch)}>{student.branch}</Badge>} />
              <InfoRow icon={<FaGraduationCap className="text-gold" />} label="Semester" value={`Sem ${student.semester}`} />
              <InfoRow icon={<FaGraduationCap className="text-gold" />} label="Year" value={`Year ${student.year}`} />
              <InfoRow icon={<RollIcon />} label="Roll Number" value={<code className="font-mono text-gold">{student.rollNumber}</code>} />
              {student.phone && (
                <InfoRow icon={<FaPhone className="text-gold" />} label="Phone" value={student.phone} />
              )}
              <InfoRow icon={<FaEnvelope className="text-gold" />} label="Email" value={student.email} />
            </div>

            <div className="pt-4 border-t border-white/10">
              <p className="text-sm text-white/50">Created: {formatDate(student.createdAt)}</p>
              <p className="text-sm text-white/50">Updated: {formatDate(student.updatedAt)}</p>
            </div>
          </CardContent>
        </Card>

        {/* Results Card */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <svg className="w-6 h-6 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                Academic Results
              </CardTitle>
              <Link to="/results/add">
                <Button size="sm" leftIcon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}>
                  Add Result
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {results.length === 0 ? (
              <div className="p-12 text-center">
                <svg className="w-16 h-16 text-white/20 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                <p className="text-white/60 mb-4">No results recorded yet</p>
                <Link to="/results/add">
                  <Button leftIcon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}>
                    Add First Result
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-white/5 border-b border-white/10">
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gold uppercase tracking-wider">Semester</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gold uppercase tracking-wider">Academic Year</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gold uppercase tracking-wider">Subjects</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gold uppercase tracking-wider">Percentage</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gold uppercase tracking-wider">CGPA</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gold uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-gold uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((result) => (
                      <tr key={result._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 text-white/70">Sem {result.semester}</td>
                        <td className="px-6 py-4 text-white/70">{result.academicYear}</td>
                        <td className="px-6 py-4 text-white/70">{result.subjects.length}</td>
                        <td className="px-6 py-4 font-semibold text-lg">
                          <span className={result.percentage >= 50 ? 'text-green-400' : 'text-red-400'}>
                            {result.percentage.toFixed(1)}%
                          </span>
                        </td>
                        <td className="px-6 py-4 font-medium text-white">{result.cgpa.toFixed(2)}</td>
                        <td className="px-6 py-4">
                          <Badge variant={result.status === 'Pass' ? 'success' : 'danger'} dot>
                            {result.status}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link to={`/results/${result._id}`} className="text-gold hover:text-gold-light text-sm font-medium">
                            View Details
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-5 h-5 flex-shrink-0">{icon}</span>
      <span className="text-white/60 text-sm w-24">{label}</span>
      <span className="flex-1 text-white">{value}</span>
    </div>
  );
}
import React from 'react';
import { Link } from 'react-router-dom';
import { usePaginatedApi, useApi } from '../../hooks/useApi';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Skeleton, SkeletonDashboard } from '../../components/ui';
import {
  FaUsers,
  FaClipboardList,
  FaCheckCircle,
  FaTimesCircle,
  FaChartLine,
  FaGraduationCap,
  FaPlus,
} from 'react-icons/fa';
import { cn, formatPercentage, formatCGPA, getBranchColor } from '../../utils/helpers';
import type { Student, Result, DashboardStats } from '../../types';

const statCards = [
  { key: 'totalStudents', label: 'Total Students', icon: FaUsers, color: 'from-blue-500 to-blue-600', iconBg: 'bg-blue-500/20' },
  { key: 'totalResults', label: 'Results Entered', icon: FaClipboardList, color: 'from-purple-500 to-purple-600', iconBg: 'bg-purple-500/20' },
  { key: 'passCount', label: 'Pass Results', icon: FaCheckCircle, color: 'from-green-500 to-green-600', iconBg: 'bg-green-500/20' },
  { key: 'failCount', label: 'Fail Results', icon: FaTimesCircle, color: 'from-red-500 to-red-600', iconBg: 'bg-red-500/20' },
];

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const isStudent = user?.role === 'student';

  const { data: studentsData, loading: studentsLoading, execute: fetchStudents } = usePaginatedApi<Student>(
    (params) => api.getStudents(params),
    { initialPage: 1, initialLimit: 5 }
  );

  const { data: resultsData, loading: resultsLoading, execute: fetchResults } = usePaginatedApi<Result>(
    (params) => api.getResults(params),
    { initialPage: 1, initialLimit: 5 }
  );

  const { data: statsData, loading: statsLoading, execute: fetchStats } = useApi<DashboardStats>(
    () => api.getResultStats(),
    {}
  );

  React.useEffect(() => {
    fetchStudents({ sort: '-createdAt' });
    fetchResults({ sort: '-createdAt' });
    if (!isStudent) fetchStats();
  }, [fetchStudents, fetchResults, fetchStats, isStudent]);

  const loading = studentsLoading || resultsLoading || (statsLoading && !isStudent);

  if (loading && !studentsData && !resultsData) {
    return <SkeletonDashboard />;
  }

  const recentStudents = studentsData?.data || [];
  const recentResults = resultsData?.data || [];
  const stats = statsData || {
    totalStudents: 0,
    totalResults: 0,
    passCount: 0,
    failCount: 0,
    averagePercentage: 0,
    passRate: 0,
  };

  const statValues = {
    totalStudents: stats.totalStudents,
    totalResults: stats.totalResults,
    passCount: stats.passCount,
    failCount: stats.failCount,
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-3xl text-white">
            {isStudent ? 'My Dashboard' : 'Dashboard'}
          </h1>
          <p className="text-white/60 mt-1">
            {isStudent
              ? 'Track your academic progress and results'
              : 'Overview of student results and statistics'}
          </p>
        </div>
        {!isStudent && (
          <div className="flex gap-3">
            <Link to="/students/add">
              <Button leftIcon={<FaPlus />}>Add Student</Button>
            </Link>
            <Link to="/results/add">
              <Button variant="primary" leftIcon={<FaPlus />}>Add Result</Button>
            </Link>
          </div>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <Card key={stat.key} hover className="group">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-white/60 text-sm font-medium uppercase tracking-wider mb-2">
                    {stat.label}
                  </p>
                  <p className="font-serif font-bold text-3xl text-white">
                    {statValues[stat.key as keyof typeof statValues]?.toLocaleString() || '—'}
                  </p>
                </div>
                <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', stat.iconBg)}>
                  <stat.icon className="text-xl" style={{ color: stat.color.split(' ')[0].replace('from-', '') }} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Key Metrics */}
      {!isStudent && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-white/50 text-sm uppercase tracking-wider mb-2">Class Average</p>
              <p className="font-serif font-bold text-4xl text-gold">{formatPercentage(stats.averagePercentage)}</p>
              <p className="text-white/50 text-sm mt-1">Across all results</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-white/50 text-sm uppercase tracking-wider mb-2">Pass Rate</p>
              <p className="font-serif font-bold text-4xl text-green-400">{formatPercentage(stats.passRate)}</p>
              <p className="text-white/50 text-sm mt-1">Semester pass ratio</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Recent Students */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FaUsers className="text-gold" />
              Recent Students
            </CardTitle>
            {!isStudent && (
              <Link to="/students">
                <Button variant="ghost" size="sm">View All</Button>
              </Link>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {recentStudents.length === 0 ? (
            <div className="p-8 text-center">
              <FaGraduationCap className="text-4xl text-white/20 mx-auto mb-3" />
              <p className="text-white/60">No students yet</p>
              {!isStudent && (
                <Link to="/students/add" className="mt-3 inline-block">
                  <Button size="sm" leftIcon={<FaPlus />}>Add First Student</Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gold uppercase tracking-wider">Student</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gold uppercase tracking-wider">Roll No.</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gold uppercase tracking-wider">Branch</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gold uppercase tracking-wider">Semester</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gold uppercase tracking-wider">Year</th>
                    {!isStudent && (
                      <th className="px-6 py-3 text-right text-xs font-semibold text-gold uppercase tracking-wider">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {recentStudents.map((student) => (
                    <tr key={student._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-gold/20 flex items-center justify-center">
                            <FaGraduationCap className="text-gold" />
                          </div>
                          <div>
                            <p className="font-medium text-white">{student.name}</p>
                            <p className="text-sm text-white/50">{student.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-mono text-gold">{student.rollNumber}</td>
                      <td className="px-6 py-4">
                        <Badge className={getBranchColor(student.branch)}>{student.branch}</Badge>
                      </td>
                      <td className="px-6 py-4 text-white/70">Sem {student.semester}</td>
                      <td className="px-6 py-4 text-white/70">Year {student.year}</td>
                      {!isStudent && (
                        <td className="px-6 py-4 text-right">
                          <Link to={`/students/${student._id}`} className="text-gold hover:text-gold-light text-sm font-medium">
                            View
                          </Link>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Results */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FaClipboardList className="text-gold" />
              Recent Results
            </CardTitle>
            {!isStudent && (
              <Link to="/results">
                <Button variant="ghost" size="sm">View All</Button>
              </Link>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {recentResults.length === 0 ? (
            <div className="p-8 text-center">
              <FaClipboardList className="text-4xl text-white/20 mx-auto mb-3" />
              <p className="text-white/60">No results yet</p>
              {!isStudent && (
                <Link to="/results/add" className="mt-3 inline-block">
                  <Button size="sm" leftIcon={<FaPlus />}>Add First Result</Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gold uppercase tracking-wider">Student</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gold uppercase tracking-wider">Semester</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gold uppercase tracking-wider">Acad. Year</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gold uppercase tracking-wider">Percentage</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gold uppercase tracking-wider">CGPA</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gold uppercase tracking-wider">Status</th>
                    {!isStudent && (
                      <th className="px-6 py-3 text-right text-xs font-semibold text-gold uppercase tracking-wider">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {recentResults.map((result) => (
                    <tr key={result._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                            <FaChartLine className="text-green-400" />
                          </div>
                          <div>
                            <p className="font-medium text-white">{result.student?.name || 'N/A'}</p>
                            <p className="text-sm text-white/50 font-mono text-gold">{result.student?.rollNumber || '—'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-white/70">Sem {result.semester}</td>
                      <td className="px-6 py-4 text-white/70">{result.academicYear}</td>
                      <td className="px-6 py-4 font-semibold text-lg">
                        <span className={cn(
                          result.percentage >= 50 ? 'text-green-400' : 'text-red-400'
                        )}>
                          {formatPercentage(result.percentage)}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-medium text-white">{formatCGPA(result.cgpa)}</td>
                      <td className="px-6 py-4">
                        <Badge variant={result.status === 'Pass' ? 'success' : 'danger'} dot>
                          {result.status}
                        </Badge>
                      </td>
                      {!isStudent && (
                        <td className="px-6 py-4 text-right">
                          <Link to={`/results/${result._id}`} className="text-gold hover:text-gold-light text-sm font-medium">
                            View
                          </Link>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
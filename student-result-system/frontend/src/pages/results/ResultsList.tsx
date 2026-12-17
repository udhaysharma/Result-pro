import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePaginatedApi } from '../../hooks/useApi';
import { api } from '../../services/api';
import { toast } from 'react-hot-toast';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Table, Pagination, Input, Select, Skeleton, SkeletonTable } from '../../components/ui';
import { Modal, ConfirmDialog } from '../../components/ui';
import { FaPlus, FaEye, FaTrash, FaSearch, FaFilter, FaTimes, FaFileAlt } from 'react-icons/fa';
import { cn, formatPercentage, formatCGPA, getBranchColor } from '../../utils/helpers';
import type { Result } from '../../types';

const STATUSES = ['Pass', 'Fail'] as const;

export const ResultsList: React.FC = () => {
  const [search, setSearch] = useState('');
  const [semester, setSemester] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [status, setStatus] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [resultToDelete, setResultToDelete] = useState<Result | null>(null);

  const { data, loading, page, limit, setPage, execute: fetchResults, reset } = usePaginatedApi<Result>(
    (params) => api.getResults(params),
    { initialPage: 1, initialLimit: 10 }
  );

  const totalPages = data?.pagination?.pages || 1;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      reset();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, reset]);

  useEffect(() => {
    fetchResults({
      search: debouncedSearch,
      semester: semester ? Number(semester) : undefined,
      academicYear,
      status,
      sort: '-createdAt',
    });
  }, [fetchResults, debouncedSearch, semester, academicYear, status, page]);

  const handleDeleteClick = (result: Result) => {
    setResultToDelete(result);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!resultToDelete) return;
    try {
      await api.deleteResult(resultToDelete._id);
      toast.success('Result deleted successfully');
      setDeleteModalOpen(false);
      setResultToDelete(null);
      fetchResults({ search: debouncedSearch, semester, academicYear, status });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete result');
    }
  };

  const columns = [
    { key: 'student', header: 'Student', render: (row: Result) => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center">
          <FaFileAlt className="text-green-400" />
        </div>
        <div>
          <p className="font-medium text-white">{row.student?.name || 'N/A'}</p>
          <p className="text-sm text-white/50 font-mono text-gold">{row.student?.rollNumber || '—'}</p>
        </div>
      </div>
    )},
    { key: 'semester', header: 'Semester', render: (row: Result) => `Sem ${row.semester}` },
    { key: 'academicYear', header: 'Acad. Year', render: (row: Result) => row.academicYear },
    { key: 'percentage', header: 'Percentage', render: (row: Result) => (
      <span className={cn('font-semibold', row.percentage >= 50 ? 'text-green-400' : 'text-red-400')}>
        {formatPercentage(row.percentage)}
      </span>
    )},
    { key: 'cgpa', header: 'CGPA', render: (row: Result) => formatCGPA(row.cgpa) },
    { key: 'status', header: 'Status', render: (row: Result) => (
      <Badge variant={row.status === 'Pass' ? 'success' : 'danger'} dot>{row.status}</Badge>
    )},
    { key: 'remarks', header: 'Remarks', render: (row: Result) => (
      <span className="text-white/70">{row.remarks}</span>
    )},
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (row: Result) => (
        <div className="flex items-center justify-end gap-2">
          <Link to={`/results/${row._id}`}>
            <Button variant="ghost" size="sm" leftIcon={<FaEye />} aria-label="View result" />
          </Link>
          <Button variant="danger" size="sm" leftIcon={<FaTrash />} onClick={() => handleDeleteClick(row)} aria-label="Delete result" />
        </div>
      ),
    },
  ];

  const currentYear = new Date().getFullYear();
  const academicYears = Array.from({ length: 5 }, (_, i) => `${currentYear - i}-${String(currentYear - i + 1).slice(-2)}`);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-3xl text-white">Results</h1>
          <p className="text-white/60 mt-1">Manage student results and grades</p>
        </div>
        <Link to="/results/add">
          <Button leftIcon={<FaPlus />}>Add Result</Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-6 pt-0">
          <div className="flex flex-col sm:flex-row gap-4 mb-6 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 w-5 h-5" />
              <Input
                placeholder="Search by student name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              options={[
                { value: '', label: 'All Semesters' },
                ...[1,2,3,4,5,6,7,8].map((s) => ({ value: String(s), label: `Sem ${s}` })),
              ]}
              placeholder="Semester"
              className="w-full sm:w-40"
            />
            <Select
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              options={[
                { value: '', label: 'All Years' },
                ...academicYears.map((y) => ({ value: y, label: y })),
              ]}
              placeholder="Academic Year"
              className="w-full sm:w-48"
            />
            <Select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              options={[
                { value: '', label: 'All Status' },
                ...STATUSES.map((s) => ({ value: s, label: s })),
              ]}
              placeholder="Status"
              className="w-full sm:w-40"
            />
            {(search || semester || academicYear || status) && (
              <Button variant="ghost" size="sm" leftIcon={<FaTimes />} onClick={() => { setSearch(''); setSemester(''); setAcademicYear(''); setStatus(''); }}>
                Clear Filters
              </Button>
            )}
          </div>

          <Table
            columns={columns}
            data={data?.data || []}
            keyExtractor={(row) => row._id}
            emptyMessage="No results found"
            emptyIcon={<FaFileAlt className="text-white/20" />}
            loading={loading}
            pagination={{
              page,
              totalPages,
              onPageChange: setPage,
            }}
          />
        </CardContent>
      </Card>

      <ConfirmDialog
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Result"
        message={`Are you sure you want to delete the result for "${resultToDelete?.student?.name}" (Sem ${resultToDelete?.semester}, {resultToDelete?.academicYear})? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
};
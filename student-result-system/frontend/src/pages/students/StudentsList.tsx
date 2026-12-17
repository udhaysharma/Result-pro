import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePaginatedApi } from '../../hooks/useApi';
import { api } from '../../services/api';
import { toast } from 'react-hot-toast';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Table, Pagination, Input, Select, Skeleton, SkeletonTable } from '../../components/ui';
import { Modal, ConfirmDialog } from '../../components/ui';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaFilter, FaTimes } from 'react-icons/fa';
import { cn, getBranchColor } from '../../utils/helpers';
import type { Student } from '../../types';

const BRANCHES = ['CSE', 'ECE', 'ME', 'CE', 'IT', 'EEE'] as const;

export const StudentsList: React.FC = () => {
  const [search, setSearch] = useState('');
  const [branch, setBranch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);

  const { data, loading, page, limit, setPage, execute: fetchStudents, reset } = usePaginatedApi<Student>(
    (params) => api.getStudents(params),
    { initialPage: 1, initialLimit: 10 }
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      reset();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, reset]);

  useEffect(() => {
    fetchStudents({ search: debouncedSearch, branch, sort: '-createdAt' });
  }, [fetchStudents, debouncedSearch, branch, page]);

  const totalPages = data?.pagination?.pages || 1;

  const handleDeleteClick = (student: Student) => {
    setStudentToDelete(student);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!studentToDelete) return;
    try {
      await api.deleteStudent(studentToDelete._id);
      toast.success('Student deleted successfully');
      setDeleteModalOpen(false);
      setStudentToDelete(null);
      fetchStudents({ search: debouncedSearch, branch });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete student');
    }
  };

  const columns = [
    { key: 'name', header: 'Name', render: (row: Student) => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gold/20 flex items-center justify-center">
          <svg className="w-5 h-5 text-gold" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
        </div>
        <div>
          <p className="font-medium text-white">{row.name}</p>
          <p className="text-sm text-white/50">{row.email}</p>
        </div>
      </div>
    )},
    { key: 'rollNumber', header: 'Roll No.', render: (row: Student) => (
      <code className="font-mono text-gold">{row.rollNumber}</code>
    )},
    { key: 'branch', header: 'Branch', render: (row: Student) => (
      <Badge className={getBranchColor(row.branch)}>{row.branch}</Badge>
    )},
    { key: 'semester', header: 'Semester', render: (row: Student) => `Sem ${row.semester}` },
    { key: 'year', header: 'Year', render: (row: Student) => `Year ${row.year}` },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (row: Student) => (
        <div className="flex items-center justify-end gap-2">
          <Link to={`/students/${row._id}/edit`}>
            <Button variant="ghost" size="sm" leftIcon={<FaEdit />} aria-label="Edit student" />
          </Link>
          <Button variant="danger" size="sm" leftIcon={<FaTrash />} onClick={() => handleDeleteClick(row)} aria-label="Delete student" />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-3xl text-white">Students</h1>
          <p className="text-white/60 mt-1">Manage student records</p>
        </div>
        <Link to="/students/add">
          <Button leftIcon={<FaPlus />}>Add Student</Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-6 pt-0">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 w-5 h-5" />
              <Input
                placeholder="Search by name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              options={[
                { value: '', label: 'All Branches' },
                ...BRANCHES.map((b) => ({ value: b, label: b })),
              ]}
              placeholder="Filter by branch"
              className="w-full sm:w-48"
            />
            {(search || branch) && (
              <Button variant="ghost" size="sm" leftIcon={<FaTimes />} onClick={() => { setSearch(''); setBranch(''); }}>
                Clear Filters
              </Button>
            )}
          </div>

          <Table
            columns={columns}
            data={data?.data || []}
            keyExtractor={(row) => row._id}
            emptyMessage="No students found"
            emptyIcon={<FaSearch className="text-white/20" />}
            loading={loading}
            pagination={{
              page,
              totalPages: totalPages,
              onPageChange: setPage,
            }}
          />
        </CardContent>
      </Card>

      <ConfirmDialog
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Student"
        message={`Are you sure you want to delete "${studentToDelete?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
};
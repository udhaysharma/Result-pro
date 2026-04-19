import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getStudents, deleteStudent } from '../services/api';
import { FaPlus, FaEdit, FaTrash, FaEye, FaSearch } from 'react-icons/fa';

export default function Students() {
  const [students, setStudents] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');
  const [branch,   setBranch]   = useState('');

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (branch) params.branch = branch;
      const res = await getStudents(params);
      setStudents(res.data.data);
    } catch (err) {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStudents(); }, [search, branch]); // eslint-disable-line

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete student "${name}"? This cannot be undone.`)) return;
    try {
      await deleteStudent(id);
      toast.success('Student deleted');
      fetchStudents();
    } catch {
      toast.error('Failed to delete student');
    }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>👨‍🎓 <span>Students</span></h2>
        <Link to="/students/add" className="btn btn-primary">
          <FaPlus /> Add Student
        </Link>
      </div>

      <div className="table-wrapper">
        <div className="table-header">
          <h3>All Students ({students.length})</h3>
          <div className="search-bar">
            <input
              placeholder="🔍 Search by name…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ minWidth: 200 }}
            />
            <select value={branch} onChange={(e) => setBranch(e.target.value)}>
              <option value="">All Branches</option>
              {['CSE','ECE','ME','CE','IT','EEE'].map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading-state"><div className="spinner" /><p>Loading…</p></div>
        ) : students.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📂</div>
            <h3>No students found</h3>
            <p>Try adjusting filters or add a new student.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Roll Number</th>
                <th>Email</th>
                <th>Branch</th>
                <th>Semester</th>
                <th>Year</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s, i) => (
                <tr key={s._id}>
                  <td style={{ color: 'var(--muted)' }}>{i + 1}</td>
                  <td><strong>{s.name}</strong></td>
                  <td><code style={{ color: 'var(--gold)', fontSize: '0.85rem' }}>{s.rollNumber}</code></td>
                  <td style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{s.email}</td>
                  <td><span className="badge badge-branch">{s.branch}</span></td>
                  <td>Sem {s.semester}</td>
                  <td>Year {s.year}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Link to={`/students/edit/${s._id}`} className="btn btn-secondary btn-sm" title="Edit">
                        <FaEdit />
                      </Link>
                      <button
                        className="btn btn-danger btn-sm"
                        title="Delete"
                        onClick={() => handleDelete(s._id, s.name)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

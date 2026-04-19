import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getResults, deleteResult } from '../services/api';
import { FaPlus, FaEye, FaTrash } from 'react-icons/fa';

export default function Results() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchResults = async () => {
    setLoading(true);
    try {
      const res = await getResults();
      setResults(res.data.data);
    } catch {
      toast.error('Failed to load results');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchResults(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this result? This cannot be undone.')) return;
    try {
      await deleteResult(id);
      toast.success('Result deleted');
      fetchResults();
    } catch {
      toast.error('Failed to delete result');
    }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>📋 <span>Results</span></h2>
        <Link to="/results/add" className="btn btn-primary">
          <FaPlus /> Add Result
        </Link>
      </div>

      <div className="table-wrapper">
        <div className="table-header">
          <h3>All Results ({results.length})</h3>
        </div>

        {loading ? (
          <div className="loading-state"><div className="spinner" /><p>Loading…</p></div>
        ) : results.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📄</div>
            <h3>No results yet</h3>
            <p>Start by adding a result for a student.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Student</th>
                <th>Roll No.</th>
                <th>Semester</th>
                <th>Academic Year</th>
                <th>Percentage</th>
                <th>CGPA</th>
                <th>Status</th>
                <th>Remarks</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r, i) => (
                <tr key={r._id}>
                  <td style={{ color: 'var(--muted)' }}>{i + 1}</td>
                  <td><strong>{r.student?.name || 'N/A'}</strong></td>
                  <td><code style={{ color: 'var(--gold)', fontSize: '0.82rem' }}>{r.student?.rollNumber || '—'}</code></td>
                  <td>Sem {r.semester}</td>
                  <td style={{ color: 'var(--muted)' }}>{r.academicYear}</td>
                  <td>
                    <span style={{ color: r.percentage >= 50 ? 'var(--green)' : 'var(--red)', fontWeight: 700 }}>
                      {r.percentage}%
                    </span>
                  </td>
                  <td>{r.cgpa}</td>
                  <td>
                    <span className={`badge badge-${r.status === 'Pass' ? 'pass' : 'fail'}`}>
                      {r.status}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{r.remarks}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Link to={`/results/${r._id}`} className="btn btn-secondary btn-sm" title="View">
                        <FaEye />
                      </Link>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r._id)} title="Delete">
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

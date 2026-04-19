import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStudents, getResults } from '../services/api';
import { FaUsers, FaClipboardList, FaCheckCircle, FaTimesCircle, FaPlus } from 'react-icons/fa';

export default function Dashboard() {
  const [students, setStudents] = useState([]);
  const [results,  setResults]  = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    Promise.all([getStudents(), getResults()])
      .then(([sRes, rRes]) => {
        setStudents(sRes.data.data);
        setResults(rRes.data.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const passCount = results.filter((r) => r.status === 'Pass').length;
  const failCount = results.filter((r) => r.status === 'Fail').length;
  const avgPct    = results.length
    ? (results.reduce((s, r) => s + (r.percentage || 0), 0) / results.length).toFixed(1)
    : '—';

  const stats = [
    { label: 'Total Students', value: students.length, icon: '👨‍🎓', color: '#4fc3f7' },
    { label: 'Results Entered', value: results.length, icon: '📋', color: '#d4a017' },
    { label: 'Pass Results',   value: passCount,       icon: '✅', color: '#43e97b' },
    { label: 'Fail Results',   value: failCount,       icon: '❌', color: '#ff6b6b' },
  ];

  if (loading) return (
    <div className="loading-state fade-in">
      <div className="spinner" />
      <p>Loading dashboard…</p>
    </div>
  );

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h2>📊 <span>Dashboard</span></h2>
          <p style={{ color: 'var(--muted)', marginTop: 4 }}>
            Student Result Management System — CSE Department
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/students/add" className="btn btn-secondary">
            <FaPlus /> Add Student
          </Link>
          <Link to="/results/add" className="btn btn-primary">
            <FaPlus /> Add Result
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="stats-grid">
        {stats.map((s) => (
          <div
            key={s.label}
            className="stat-card"
            style={{ '--accent-color': s.color }}
          >
            <div className="stat-icon" style={{ background: s.color + '22', fontSize: '1.6rem' }}>
              {s.icon}
            </div>
            <div className="stat-info">
              <h3>{s.value}</h3>
              <p>{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Average % */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: 8 }}>CLASS AVERAGE</p>
          <h2 style={{ fontSize: '3.5rem', color: 'var(--gold)' }}>{avgPct}%</h2>
          <p style={{ color: 'var(--muted)', marginTop: 4 }}>Across all results</p>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: 8 }}>PASS RATE</p>
          <h2 style={{ fontSize: '3.5rem', color: 'var(--green)' }}>
            {results.length ? Math.round((passCount / results.length) * 100) : '—'}%
          </h2>
          <p style={{ color: 'var(--muted)', marginTop: 4 }}>Semester pass ratio</p>
        </div>
      </div>

      {/* Recent students */}
      <div className="table-wrapper">
        <div className="table-header">
          <h3>🎓 Recent Students</h3>
          <Link to="/students" className="btn btn-secondary btn-sm">View All</Link>
        </div>
        {students.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📂</div>
            <h3>No students yet</h3>
            <p>Start by adding students to the system.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Roll No.</th>
                <th>Branch</th>
                <th>Semester</th>
              </tr>
            </thead>
            <tbody>
              {students.slice(0, 5).map((s) => (
                <tr key={s._id}>
                  <td>{s.name}</td>
                  <td><code style={{ color: 'var(--gold)', fontSize: '0.85rem' }}>{s.rollNumber}</code></td>
                  <td><span className="badge badge-branch">{s.branch}</span></td>
                  <td>Sem {s.semester}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

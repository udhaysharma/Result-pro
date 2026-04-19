import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getResult } from '../services/api';
import { FaArrowLeft, FaPrint } from 'react-icons/fa';

export default function ViewResult() {
  const { id } = useParams();
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getResult(id)
      .then((res) => setResult(res.data.data))
      .catch(() => toast.error('Result not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading-state fade-in"><div className="spinner" /><p>Loading result…</p></div>;
  if (!result)  return <div className="empty-state fade-in"><div className="empty-icon">❌</div><h3>Result not found</h3></div>;

  const s = result.student;

  const gradeColor = (g) => {
    if (g === 'O' || g === 'A+') return 'var(--green)';
    if (g === 'F') return 'var(--red)';
    return 'var(--gold)';
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>📄 <span>Result Card</span></h2>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary" onClick={() => window.print()}>
            <FaPrint /> Print
          </button>
          <Link to="/results" className="btn btn-secondary"><FaArrowLeft /> Back</Link>
        </div>
      </div>

      {/* Result header */}
      <div className="result-detail-header">
        <div>
          <div style={{ color: 'var(--muted)', fontSize: '0.8rem', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Student Result Card
          </div>
          <h2 style={{ fontSize: '1.8rem', marginBottom: 4 }}>{s?.name}</h2>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8 }}>
            <InfoChip label="Roll No." value={s?.rollNumber} />
            <InfoChip label="Branch"   value={s?.branch} />
            <InfoChip label="Semester" value={`Sem ${result.semester}`} />
            <InfoChip label="Acad. Year" value={result.academicYear} />
          </div>
          {s?.email && (
            <div style={{ color: 'var(--muted)', fontSize: '0.85rem', marginTop: 10 }}>
              📧 {s.email} {s?.phone && `  |  📞 ${s.phone}`}
            </div>
          )}
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '4rem', fontFamily: "'Playfair Display', serif", fontWeight: 700, color: 'var(--gold)', lineHeight: 1 }}>
            {result.percentage}%
          </div>
          <div style={{ color: 'var(--muted)', fontSize: '0.85rem', marginTop: 4 }}>Overall Percentage</div>
          <div style={{ marginTop: 12 }}>
            <span className={`badge badge-${result.status === 'Pass' ? 'pass' : 'fail'}`} style={{ fontSize: '0.9rem', padding: '6px 16px' }}>
              {result.status}
            </span>
          </div>
          <div style={{ color: 'var(--muted)', fontSize: '0.85rem', marginTop: 8 }}>{result.remarks}</div>
        </div>
      </div>

      {/* Metrics */}
      <div className="metrics-row">
        <MetricBox val={result.totalMarks}    label="Total Marks" />
        <MetricBox val={result.obtainedMarks} label="Marks Obtained" />
        <MetricBox val={`${result.percentage}%`} label="Percentage" color={result.percentage >= 50 ? 'var(--green)' : 'var(--red)'} />
        <MetricBox val={result.cgpa}          label="CGPA" />
        <MetricBox val={result.subjects?.length} label="Subjects" />
      </div>

      {/* Subject-wise marks */}
      <div className="table-wrapper">
        <div className="table-header">
          <h3>📚 Subject-wise Marks</h3>
        </div>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Subject Name</th>
              <th>Subject Code</th>
              <th>Max Marks</th>
              <th>Marks Obtained</th>
              <th>Percentage</th>
              <th>Grade</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {result.subjects?.map((sub, i) => {
              const subPct = ((sub.marksObtained / sub.maxMarks) * 100).toFixed(1);
              const passed = sub.marksObtained >= sub.maxMarks * 0.4;
              return (
                <tr key={i}>
                  <td style={{ color: 'var(--muted)' }}>{i + 1}</td>
                  <td><strong>{sub.subjectName}</strong></td>
                  <td><code style={{ color: 'var(--accent)', fontSize: '0.85rem' }}>{sub.subjectCode}</code></td>
                  <td>{sub.maxMarks}</td>
                  <td style={{ fontWeight: 700 }}>{sub.marksObtained}</td>
                  <td>{subPct}%</td>
                  <td>
                    <span className="grade-pill" style={{ color: gradeColor(sub.grade), background: `${gradeColor(sub.grade)}22` }}>
                      {sub.grade}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${passed ? 'pass' : 'fail'}`}>
                      {passed ? 'Pass' : 'Fail'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer note */}
      <div style={{
        marginTop: '1.5rem',
        padding: '1rem 1.5rem',
        background: 'rgba(212,160,23,0.06)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        color: 'var(--muted)',
        fontSize: '0.82rem',
      }}>
        <strong style={{ color: 'var(--gold)' }}>Grading Scale:</strong>&nbsp;&nbsp;
        O (≥90%) &nbsp;|&nbsp; A+ (≥80%) &nbsp;|&nbsp; A (≥70%) &nbsp;|&nbsp; B+ (≥60%) &nbsp;|&nbsp; B (≥50%) &nbsp;|&nbsp; C (≥40%) &nbsp;|&nbsp; F (&lt;40%)
        &nbsp;&nbsp;|&nbsp;&nbsp; CGPA = Percentage / 9.5
      </div>
    </div>
  );
}

function InfoChip({ label, value }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.06)',
      border: '1px solid var(--border)',
      borderRadius: 8,
      padding: '4px 12px',
      fontSize: '0.82rem',
    }}>
      <span style={{ color: 'var(--muted)' }}>{label}: </span>
      <span style={{ color: 'var(--text)', fontWeight: 600 }}>{value}</span>
    </div>
  );
}

function MetricBox({ val, label, color = 'var(--gold)' }) {
  return (
    <div className="metric-box">
      <div className="metric-val" style={{ color }}>{val}</div>
      <div className="metric-label">{label}</div>
    </div>
  );
}

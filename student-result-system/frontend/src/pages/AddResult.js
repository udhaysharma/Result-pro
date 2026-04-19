import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getStudents, createResult } from '../services/api';
import { FaPlus, FaTrash, FaSave, FaArrowLeft } from 'react-icons/fa';

const EMPTY_SUBJECT = { subjectName: '', subjectCode: '', maxMarks: 100, marksObtained: '' };

const DEFAULT_SUBJECTS = [
  { subjectName: 'Mathematics', subjectCode: 'MA301', maxMarks: 100, marksObtained: '' },
  { subjectName: 'Data Structures', subjectCode: 'CS302', maxMarks: 100, marksObtained: '' },
  { subjectName: 'Operating Systems', subjectCode: 'CS303', maxMarks: 100, marksObtained: '' },
  { subjectName: 'Computer Networks', subjectCode: 'CS304', maxMarks: 100, marksObtained: '' },
  { subjectName: 'DBMS', subjectCode: 'CS305', maxMarks: 100, marksObtained: '' },
];

function calcGrade(obtained, max) {
  const pct = (obtained / max) * 100;
  if (pct >= 90) return 'O';
  if (pct >= 80) return 'A+';
  if (pct >= 70) return 'A';
  if (pct >= 60) return 'B+';
  if (pct >= 50) return 'B';
  if (pct >= 40) return 'C';
  return 'F';
}

export default function AddResult() {
  const navigate = useNavigate();
  const [students,     setStudents]     = useState([]);
  const [selectedStud, setSelectedStud] = useState('');
  const [semester,     setSemester]     = useState('');
  const [academicYear, setAcademicYear] = useState('2024-25');
  const [subjects,     setSubjects]     = useState(DEFAULT_SUBJECTS);
  const [loading,      setLoading]      = useState(false);

  useEffect(() => {
    getStudents()
      .then((res) => setStudents(res.data.data))
      .catch(() => toast.error('Could not load students'));
  }, []);

  const updateSubject = (idx, field, value) => {
    const updated = [...subjects];
    updated[idx] = { ...updated[idx], [field]: value };
    setSubjects(updated);
  };

  const addSubject = () => setSubjects([...subjects, { ...EMPTY_SUBJECT }]);

  const removeSubject = (idx) => {
    if (subjects.length === 1) { toast.error('At least one subject required'); return; }
    setSubjects(subjects.filter((_, i) => i !== idx));
  };

  const totalMax      = subjects.reduce((s, sub) => s + Number(sub.maxMarks || 0), 0);
  const totalObtained = subjects.reduce((s, sub) => s + Number(sub.marksObtained || 0), 0);
  const previewPct    = totalMax ? ((totalObtained / totalMax) * 100).toFixed(1) : '—';
  const previewCGPA   = totalMax ? ((totalObtained / totalMax) * 100 / 9.5).toFixed(2) : '—';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedStud)  { toast.error('Please select a student'); return; }
    if (!semester)       { toast.error('Please select a semester'); return; }
    if (!academicYear.trim()) { toast.error('Academic year is required'); return; }

    for (const sub of subjects) {
      if (!sub.subjectName.trim() || !sub.subjectCode.trim()) {
        toast.error('All subject name and code fields are required'); return;
      }
      if (sub.marksObtained === '' || sub.marksObtained === null) {
        toast.error(`Enter marks for: ${sub.subjectName}`); return;
      }
      if (Number(sub.marksObtained) > Number(sub.maxMarks)) {
        toast.error(`Marks for "${sub.subjectName}" exceed max marks`); return;
      }
    }

    setLoading(true);
    try {
      const payload = {
        student: selectedStud,
        semester: Number(semester),
        academicYear,
        subjects: subjects.map((s) => ({
          ...s,
          maxMarks:      Number(s.maxMarks),
          marksObtained: Number(s.marksObtained),
        })),
      };
      await createResult(payload);
      toast.success('Result added successfully! 🎉');
      navigate('/results');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add result');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>➕ <span>Add Result</span></h2>
        <Link to="/results" className="btn btn-secondary"><FaArrowLeft /> Back</Link>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Basic info */}
        <div className="form-card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1.2rem', color: 'var(--gold)' }}>📝 Basic Information</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Student *</label>
              <select value={selectedStud} onChange={(e) => setSelectedStud(e.target.value)}>
                <option value="">— Select Student —</option>
                {students.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} ({s.rollNumber})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Semester *</label>
              <select value={semester} onChange={(e) => setSemester(e.target.value)}>
                <option value="">— Select Semester —</option>
                {[1,2,3,4,5,6,7,8].map((s) => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Academic Year *</label>
              <input
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                placeholder="e.g. 2024-25"
              />
            </div>
          </div>
        </div>

        {/* Subjects */}
        <div className="form-card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
            <h3 style={{ color: 'var(--gold)' }}>📚 Subjects & Marks</h3>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addSubject}>
              <FaPlus /> Add Subject
            </button>
          </div>

          {/* Header row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1.5fr 1fr 1fr auto',
            gap: 10,
            padding: '8px 12px',
            color: 'var(--muted)',
            fontSize: '0.78rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
          }}>
            <span>Subject Name</span>
            <span>Subject Code</span>
            <span>Max Marks</span>
            <span>Marks Obtained</span>
            <span>Grade</span>
          </div>

          {subjects.map((sub, idx) => {
            const grade = sub.marksObtained !== '' ? calcGrade(Number(sub.marksObtained), Number(sub.maxMarks)) : '—';
            const gradeColor = grade === 'F' ? 'var(--red)' : grade === 'O' || grade === 'A+' ? 'var(--green)' : 'var(--gold)';
            return (
              <div className="subject-row" key={idx}>
                <div className="form-group" style={{ margin: 0 }}>
                  <input
                    placeholder="Subject Name"
                    value={sub.subjectName}
                    onChange={(e) => updateSubject(idx, 'subjectName', e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <input
                    placeholder="Code"
                    value={sub.subjectCode}
                    onChange={(e) => updateSubject(idx, 'subjectCode', e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <input
                    type="number"
                    placeholder="100"
                    min="0"
                    value={sub.maxMarks}
                    onChange={(e) => updateSubject(idx, 'maxMarks', e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <input
                    type="number"
                    placeholder="0"
                    min="0"
                    max={sub.maxMarks}
                    value={sub.marksObtained}
                    onChange={(e) => updateSubject(idx, 'marksObtained', e.target.value)}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontWeight: 700, color: gradeColor, minWidth: 28, textAlign: 'center' }}>
                    {grade}
                  </span>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeSubject(idx)}
                    title="Remove"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Preview */}
        <div className="form-card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem', color: 'var(--gold)' }}>📊 Live Preview</h3>
          <div className="metrics-row">
            <div className="metric-box">
              <div className="metric-val">{totalMax}</div>
              <div className="metric-label">Total Marks</div>
            </div>
            <div className="metric-box">
              <div className="metric-val">{totalObtained}</div>
              <div className="metric-label">Marks Obtained</div>
            </div>
            <div className="metric-box">
              <div className="metric-val" style={{ color: Number(previewPct) >= 50 ? 'var(--green)' : 'var(--red)' }}>
                {previewPct}%
              </div>
              <div className="metric-label">Percentage</div>
            </div>
            <div className="metric-box">
              <div className="metric-val">{previewCGPA}</div>
              <div className="metric-label">CGPA</div>
            </div>
            <div className="metric-box">
              <div className="metric-val" style={{ color: Number(previewPct) >= 40 ? 'var(--green)' : 'var(--red)', fontSize: '1.4rem' }}>
                {totalMax ? (Number(previewPct) >= 40 ? '✅ Pass' : '❌ Fail') : '—'}
              </div>
              <div className="metric-label">Status</div>
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={loading}>
            <FaSave /> {loading ? 'Saving…' : 'Save Result'}
          </button>
          <Link to="/results" className="btn btn-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  );
}

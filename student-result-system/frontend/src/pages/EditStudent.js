import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getStudent, updateStudent } from '../services/api';
import { FaArrowLeft, FaSave } from 'react-icons/fa';

export default function EditStudent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form,    setForm]    = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getStudent(id)
      .then((res) => setForm(res.data.data))
      .catch(() => toast.error('Student not found'));
  }, [id]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateStudent(id, form);
      toast.success('Student updated successfully!');
      navigate('/students');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  if (!form) return <div className="loading-state fade-in"><div className="spinner" /><p>Loading…</p></div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>✏️ <span>Edit Student</span></h2>
        <Link to="/students" className="btn btn-secondary"><FaArrowLeft /> Back</Link>
      </div>

      <div className="form-card">
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            {[
              { label: 'Full Name *',      name: 'name',       placeholder: 'Student name' },
              { label: 'Roll Number *',    name: 'rollNumber', placeholder: 'Roll number' },
              { label: 'Email Address *',  name: 'email',      placeholder: 'Email' },
              { label: 'Phone Number',     name: 'phone',      placeholder: '10-digit number' },
            ].map((f) => (
              <div className="form-group" key={f.name}>
                <label>{f.label}</label>
                <input name={f.name} value={form[f.name] || ''} onChange={onChange} placeholder={f.placeholder} />
              </div>
            ))}

            <div className="form-group">
              <label>Branch *</label>
              <select name="branch" value={form.branch} onChange={onChange}>
                {['CSE','ECE','ME','CE','IT','EEE'].map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Semester *</label>
              <select name="semester" value={form.semester} onChange={onChange}>
                {[1,2,3,4,5,6,7,8].map((s) => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Year *</label>
              <select name="year" value={form.year} onChange={onChange}>
                {[1,2,3,4].map((y) => (
                  <option key={y} value={y}>Year {y}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-actions">
            <button className="btn btn-primary" type="submit" disabled={loading}>
              <FaSave /> {loading ? 'Saving…' : 'Update Student'}
            </button>
            <Link to="/students" className="btn btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { createStudent } from '../services/api';
import { FaArrowLeft, FaSave } from 'react-icons/fa';

const INITIAL = {
  name: '', rollNumber: '', email: '',
  branch: '', semester: '', year: '', phone: '',
};

export default function AddStudent() {
  const navigate = useNavigate();
  const [form, setForm]       = useState(INITIAL);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors]   = useState({});

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim())       errs.name = 'Name is required';
    if (!form.rollNumber.trim()) errs.rollNumber = 'Roll number is required';
    if (!form.email.trim())      errs.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Invalid email format';
    if (!form.branch)            errs.branch = 'Branch is required';
    if (!form.semester)          errs.semester = 'Semester is required';
    if (!form.year)              errs.year = 'Year is required';
    if (form.phone && !/^[0-9]{10}$/.test(form.phone)) errs.phone = 'Must be 10 digits';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      await createStudent(form);
      toast.success('Student added successfully! 🎉');
      navigate('/students');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to add student';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>➕ <span>Add Student</span></h2>
        <Link to="/students" className="btn btn-secondary"><FaArrowLeft /> Back</Link>
      </div>

      <div className="form-card">
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <Field label="Full Name *" name="name" value={form.name} onChange={onChange} placeholder="e.g. Rahul Kumar" error={errors.name} />
            <Field label="Roll Number *" name="rollNumber" value={form.rollNumber} onChange={onChange} placeholder="e.g. CSE2024001" error={errors.rollNumber} />
            <Field label="Email Address *" name="email" type="email" value={form.email} onChange={onChange} placeholder="student@college.edu" error={errors.email} />
            <Field label="Phone Number" name="phone" value={form.phone} onChange={onChange} placeholder="10-digit mobile number" error={errors.phone} />

            <div className="form-group">
              <label>Branch *</label>
              <select name="branch" value={form.branch} onChange={onChange}>
                <option value="">— Select Branch —</option>
                {['CSE','ECE','ME','CE','IT','EEE'].map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
              {errors.branch && <ErrMsg msg={errors.branch} />}
            </div>

            <div className="form-group">
              <label>Semester *</label>
              <select name="semester" value={form.semester} onChange={onChange}>
                <option value="">— Select Semester —</option>
                {[1,2,3,4,5,6,7,8].map((s) => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
              {errors.semester && <ErrMsg msg={errors.semester} />}
            </div>

            <div className="form-group">
              <label>Year *</label>
              <select name="year" value={form.year} onChange={onChange}>
                <option value="">— Select Year —</option>
                {[1,2,3,4].map((y) => (
                  <option key={y} value={y}>Year {y}</option>
                ))}
              </select>
              {errors.year && <ErrMsg msg={errors.year} />}
            </div>
          </div>

          <div className="form-actions">
            <button className="btn btn-primary" type="submit" disabled={loading}>
              <FaSave /> {loading ? 'Saving…' : 'Save Student'}
            </button>
            <Link to="/students" className="btn btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, name, value, onChange, placeholder, error, type = 'text' }) {
  return (
    <div className="form-group">
      <label>{label}</label>
      <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder} />
      {error && <ErrMsg msg={error} />}
    </div>
  );
}

function ErrMsg({ msg }) {
  return <span style={{ color: 'var(--red)', fontSize: '0.78rem', marginTop: 2 }}>{msg}</span>;
}

import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

// ── Students ─────────────────────────────────────────────────
export const getStudents  = (params) => API.get('/students', { params });
export const getStudent   = (id)     => API.get(`/students/${id}`);
export const createStudent = (data)  => API.post('/students', data);
export const updateStudent = (id, data) => API.put(`/students/${id}`, data);
export const deleteStudent = (id)    => API.delete(`/students/${id}`);

// ── Results ──────────────────────────────────────────────────
export const getResults         = ()       => API.get('/results');
export const getResult          = (id)     => API.get(`/results/${id}`);
export const getResultByStudent = (sid)    => API.get(`/results/student/${sid}`);
export const createResult       = (data)   => API.post('/results', data);
export const updateResult       = (id, data) => API.put(`/results/${id}`, data);
export const deleteResult       = (id)     => API.delete(`/results/${id}`);

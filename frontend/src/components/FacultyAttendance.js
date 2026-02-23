import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function FacultyAttendance(){
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0,10));
  const [present, setPresent] = useState(new Set());
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('info');
  const [saving, setSaving] = useState(false);

  useEffect(()=>{
    api.get('/faculty/courses').then(res => {
      const cs = res.data || [];
      setCourses(cs);
      if (cs.length) setSelectedCourse(String(cs[0]._id));
    }).catch(()=>{});
  },[]);

  useEffect(()=>{
    if (!selectedCourse) return;
    api.get(`/faculty/students?course=${selectedCourse}`).then(res => {
      const list = (res.data || []).map(s => ({ ...s, _id: String(s._id) }));
      setStudents(list);
    }).catch((err)=>{
      console.error('Error fetching faculty students', err);
      setStudents([]);
    });
  },[selectedCourse]);

  // No-enrollment mode: backend returns all students for an assigned course, so no client-side fallback needed.

  const toggle = id => {
    const sid = String(id);
    const s = new Set(present);
    if (s.has(sid)) s.delete(sid); else s.add(sid);
    setPresent(s);
  }

  const submit = async e => {
    e.preventDefault();
    if (!selectedCourse) return setMsg('Please select a course');
    setMsg(''); setMsgType('info'); setSaving(true);
    try {
      const payload = { course: selectedCourse, date, present: Array.from(present) };
      const res = await api.post('/faculty/attendance', payload);
      setMsgType('success'); setMsg('Attendance saved');
    } catch (err) {
      console.error('Save attendance failed', err);
      const serverMsg = err?.response?.data?.msg || err?.response?.data || err.message || 'Unknown error';
      setMsgType('danger'); setMsg(`Error saving attendance: ${serverMsg}`);
    } finally { setSaving(false); }
  }

  return (
    <div className="container mt-4">
      <h3>Mark Attendance</h3>
  {msg && <div className={`alert alert-${msgType}`}>{msg}</div>}
      <form onSubmit={submit}>
        <div className="mb-3">
          <label className="form-label">Course</label>
          <select className="form-select" value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)}>
            <option value="">-- select course --</option>
            {courses.map(c => <option key={c._id} value={c._id}>{c.code} - {c.title}</option>)}
          </select>
        </div>
        <div className="mb-3">
          <label className="form-label">Date</label>
          <input type="date" className="form-control" value={date} onChange={e=>setDate(e.target.value)} />
        </div>
        <div className="mb-3">
          <label className="form-label">Students</label>
          {students.length===0 && <div className="alert alert-warning">No students found for this course. Ensure students are enrolled in the course.</div>}
          <div className="list-group">
            {students.map(s => (
              <label key={s._id} className="list-group-item d-flex justify-content-between align-items-center">
                <div>
                  <strong>{s.name || (s.firstName? `${s.firstName} ${s.lastName}` : 'Unnamed student')}</strong>
                  <div className="text-muted">{s.email}</div>
                </div>
                <input type="checkbox" checked={present.has(s._id)} onChange={()=>toggle(s._id)} />
              </label>
            ))}
          </div>
        </div>
        <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Attendance'}</button>
      </form>
    </div>
  )
}

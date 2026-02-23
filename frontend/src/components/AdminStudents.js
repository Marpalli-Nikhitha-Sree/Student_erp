import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function AdminStudents(){
  const [students, setStudents] = useState([]);
  const [studentForm, setStudentForm] = useState({ name: '', email: '', password: '' });
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [courses, setCourses] = useState([]);
  const [selectedCourses, setSelectedCourses] = useState([]);

  useEffect(()=>{ fetchStudents(); fetchCourses(); }, []);
  const fetchCourses = async ()=>{ try{ const res = await api.get('/admin/courses'); setCourses(res.data || []); }catch(err){ console.error(err); } }
  const fetchStudents = async ()=>{
    try{ const res = await api.get('/admin/students'); setStudents(res.data || []); }catch(err){ console.error(err); }
  }

  const addOrUpdateStudent = async ()=>{
    try{
      if (editingStudentId) {
        await api.put(`/admin/students/${editingStudentId}`, { ...studentForm, courses: selectedCourses });
      } else {
        // when creating a student via admin registration, do not send course assignments
        await api.post('/admin/students', { ...studentForm });
      }
      setStudentForm({ name: '', email: '', password: '' });
      setSelectedCourses([]);
      setEditingStudentId(null);
      fetchStudents();
    }catch(err){ alert(err.response?.data?.msg || 'Error'); }
  };

  const editStudent = (s)=>{
    setEditingStudentId(s._id);
    setStudentForm({ name: s.name, email: s.email, password: '' });
    setSelectedCourses((s.courses||[]).map(c=>typeof c === 'string' ? c : c._id));
  };

  const deleteStudent = async (id)=>{
    if (!confirm('Delete this student?')) return;
    try{ await api.delete(`/admin/students/${id}`); fetchStudents(); }catch(err){ alert('Error'); }
  };

  return (
    <div className="container mt-4">
      <h3>Manage Students</h3>
      <div className="card p-3 mb-3">
        <h5>{editingStudentId ? 'Edit Student' : 'Add Student'}</h5>
        <input className="form-control mb-2" placeholder="Name" value={studentForm.name} onChange={e=>setStudentForm({...studentForm,name:e.target.value})} />
        <input className="form-control mb-2" placeholder="Email" value={studentForm.email} onChange={e=>setStudentForm({...studentForm,email:e.target.value})} />
        <input type="password" className="form-control mb-2" placeholder="Password" value={studentForm.password} onChange={e=>setStudentForm({...studentForm,password:e.target.value})} />
        {editingStudentId && (
          <>
            <label className="form-label">Assign Courses</label>
            <select className="form-select mb-2" multiple value={selectedCourses} onChange={e=> setSelectedCourses(Array.from(e.target.selectedOptions).map(o=>o.value))}>
              {courses.map(c=> <option key={c._id} value={c._id}>{c.code} - {c.title}</option>)}
            </select>
          </>
        )}
        <div>
          <button className="btn btn-success me-2" onClick={addOrUpdateStudent}>{editingStudentId ? 'Update' : 'Add'}</button>
          {editingStudentId && <button className="btn btn-secondary" onClick={()=>{ setEditingStudentId(null); setStudentForm({name:'',email:'',password:''}); }}>Cancel</button>}
        </div>
      </div>

      <h5>Students</h5>
      <ul className="list-group">
        {students.map(s=> (
          <li key={s._id} className="list-group-item d-flex justify-content-between align-items-center">
            <div>
              <div><strong>{s.name}</strong></div>
              <div className="text-muted" style={{fontSize:12}}>{s.email}</div>
              {s.courses && s.courses.length>0 && (
                <div className="text-muted small mt-1">Courses: {s.courses.map(c=> typeof c === 'string' ? c : (c.code || c.title)).join(', ')}</div>
              )}
            </div>
            <div>
              <button className="btn btn-sm btn-primary me-2" onClick={()=>editStudent(s)}>Edit</button>
              <button className="btn btn-sm btn-danger" onClick={()=>deleteStudent(s._id)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

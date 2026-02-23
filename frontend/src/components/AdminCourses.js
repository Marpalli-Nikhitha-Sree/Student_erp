import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function AdminCourses(){
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({ code: '', title: '', description: '' });

  useEffect(()=>{ fetchCourses(); }, []);
  const fetchCourses = async ()=>{
    try{ const res = await api.get('/admin/courses'); setCourses(res.data || []); }catch(err){ console.error(err); }
  }

  const addCourse = async ()=>{
    try{ await api.post('/admin/courses', form); fetchCourses(); setForm({code:'',title:'',description:''}); }catch(err){alert('error');}
  }

  return (
    <div className="container mt-4">
      <h3>Manage Courses</h3>
      <div className="card p-3 mb-3">
        <h5>Add Course</h5>
        <input className="form-control mb-2" placeholder="Code" value={form.code} onChange={e=>setForm({...form,code:e.target.value})} />
        <input className="form-control mb-2" placeholder="Title" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} />
        <textarea className="form-control mb-2" placeholder="Description" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} />
        <button className="btn btn-success" onClick={addCourse}>Add</button>
      </div>

      <h5>Courses</h5>
      <ul className="list-group">
        {courses.map(c=> <li key={c._id} className="list-group-item">{c.code} - {c.title}</li>)}
      </ul>
    </div>
  );
}

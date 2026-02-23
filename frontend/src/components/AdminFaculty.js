import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function AdminFaculty(){
  const [faculty, setFaculty] = useState([]);
  const [form, setForm] = useState({ name:'', email:'', password:'', courses: [] });
  const [courses, setCourses] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(()=>{ fetchFaculty(); fetchCourses(); }, []);
  const fetchFaculty = async ()=>{ try{ const res = await api.get('/admin/faculty/list'); setFaculty(res.data || []); }catch(err){ console.error(err); } }
  const fetchCourses = async ()=>{ try{ const res = await api.get('/admin/courses'); setCourses(res.data || []); }catch(err){ console.error(err); } }

  const submit = async ()=>{
    try{
      setLoading(true);
      const payload = { name: form.name, email: form.email, password: form.password, courses: form.courses };
      if (editingId) {
        await api.put(`/admin/faculty/${editingId}`, payload);
      } else {
        await api.post('/admin/faculty', payload);
      }
      setForm({ name:'', email:'', password:'', courses: [] });
      setEditingId(null);
      await fetchFaculty();
    }catch(err){ alert(err.response?.data?.msg || 'Error'); } finally { setLoading(false); }
  }

  const remove = async (id)=>{
    if (!confirm('Delete this faculty?')) return;
    try{ await api.delete(`/admin/faculty/${id}`); fetchFaculty(); }catch(err){ alert('Error'); }
  }

  const edit = (f)=>{
    const selected = (f.courses || []).map(c => typeof c === 'string' ? c : c._id);
    setForm({ name: f.name, email: f.email, password: '', courses: selected });
    setEditingId(f._id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="container mt-4">
      <h3>Manage Faculty</h3>
      <div className="card p-3 mb-3">
        <h5>Add Faculty</h5>
        <input className="form-control mb-2" placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} />
        <input className="form-control mb-2" placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} />
        <input type="password" className="form-control mb-2" placeholder="Password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} />
        <label className="form-label">Assign Courses (multi-select)</label>
        <select multiple className="form-select mb-2" value={form.courses} onChange={e=>{
          const vals = Array.from(e.target.selectedOptions).map(o=>o.value);
          setForm({...form,courses: vals});
        }}>
          {courses.map(c=> <option key={c._id} value={c._id}>{c.code} - {c.title}</option>)}
        </select>
        <div>
          <button className="btn btn-success" onClick={submit} disabled={loading}>{editingId ? 'Update Faculty' : 'Add Faculty'}</button>
          {editingId && <button className="btn btn-secondary ms-2" onClick={()=>{ setForm({ name:'', email:'', password:'', courses: [] }); setEditingId(null); }}>Cancel</button>}
        </div>
      </div>

      <h5>Faculty</h5>
      <ul className="list-group">
        {faculty.map(f=> (
          <li key={f._id} className="list-group-item d-flex justify-content-between align-items-center">
            <div>
              <div><strong>{f.name}</strong></div>
              <div className="text-muted" style={{fontSize:12}}>{f.email}</div>
              {f.courses && f.courses.length>0 && <div style={{fontSize:12}} className="mt-1">Assigned: {f.courses.map(c=> typeof c === 'string' ? c : `${c.code || ''} ${c.title||''}`).join(', ')}</div>}
            </div>
            <div>
              <button className="btn btn-sm btn-outline-primary me-2" onClick={()=>edit(f)}>Edit</button>
              <button className="btn btn-sm btn-danger" onClick={()=>remove(f._id)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

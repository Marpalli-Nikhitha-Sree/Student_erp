import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function FacultyMaterials(){
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [list, setList] = useState([]);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(()=>{ fetchCourses(); },[]);

  const fetchCourses = async ()=>{
    try{ const res = await api.get('/faculty/courses'); setCourses(res.data||[]); if (res.data && res.data.length) setSelectedCourse(res.data[0]._id); }catch(e){ console.error(e); }
  }

  const fetchList = async (courseId)=>{
    try{ const res = await api.get(`/faculty/materials?course=${courseId}`); setList(res.data || []); }catch(e){ console.error(e); setList([]); }
  }

  useEffect(()=>{ if (selectedCourse) fetchList(selectedCourse); },[selectedCourse]);

  const submit = async e =>{
    e.preventDefault();
    if (!selectedCourse) return setMsg('Select a course');
    if (!title) return setMsg('Add a title');
    if (!file) return setMsg('Choose a PDF file');
    setMsg(''); setLoading(true);
    try{
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', title);
      fd.append('course', selectedCourse);
      const res = await api.post('/faculty/materials', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setMsg('Uploaded'); setTitle(''); setFile(null); fetchList(selectedCourse);
    }catch(err){ console.error(err); setMsg(err?.response?.data?.msg || 'Upload failed'); }
    finally{ setLoading(false); }
  }

  const uploadsBase = (process.env.REACT_APP_API_URL || 'http://localhost:5001/api').replace('/api','') + '/uploads';

  return (
    <div className="container mt-4">
      <h3>Course Materials</h3>
      {msg && <div className="alert alert-info">{msg}</div>}
      <form onSubmit={submit} className="card p-3 mb-3">
        <div className="mb-2">
          <label className="form-label">Course</label>
          <select className="form-select" value={selectedCourse} onChange={e=>setSelectedCourse(e.target.value)}>
            {courses.map(c=> <option key={c._id} value={c._id}>{c.code} - {c.title}</option>)}
          </select>
        </div>
        <div className="mb-2">
          <label className="form-label">Title</label>
          <input className="form-control" value={title} onChange={e=>setTitle(e.target.value)} />
        </div>
        <div className="mb-2">
          <label className="form-label">PDF File</label>
          <input type="file" accept="application/pdf" className="form-control" onChange={e=>setFile(e.target.files[0])} />
        </div>
        <div>
          <button className="btn btn-primary" disabled={loading}>{loading? 'Uploading...':'Upload'}</button>
        </div>
      </form>

      <h5>Uploaded Materials</h5>
      <ul className="list-group">
        {list.map(m => (
          <li key={m._id} className="list-group-item d-flex justify-content-between align-items-center">
            <div>
              <div style={{fontWeight:700}}>{m.title}</div>
              <div className="text-muted" style={{fontSize:12}}>By {m.uploadedBy?.name || 'You'} • {new Date(m.createdAt).toLocaleString()}</div>
            </div>
            <div>
              <a className="btn btn-sm btn-outline-primary me-2" href={`${uploadsBase}/${m.filename}`} target="_blank" rel="noreferrer">View</a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function StudentMaterials(){
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{ let mounted = true; api.get('/student/materials').then(res => { if (mounted) setList(res.data || []); }).catch(()=>{ if (mounted) setList([]); }).finally(()=>{ if (mounted) setLoading(false); }); return ()=> mounted = false; },[]);

  const uploadsBase = (process.env.REACT_APP_API_URL || 'http://localhost:5001/api').replace('/api','') + '/uploads';

  return (
    <div className="container mt-4">
      <h3>Course Materials</h3>
      {loading && <div className="p-3">Loading materials...</div>}
      {!loading && list.length===0 && <div className="alert alert-warning">No materials available.</div>}
      <ul className="list-group">
        {list.map(m => (
          <li key={m._id} className="list-group-item d-flex justify-content-between align-items-center">
            <div>
              <div style={{fontWeight:700}}>{m.title}</div>
              <div className="text-muted" style={{fontSize:12}}>{m.course?.code || ''} {m.course?.title ? `- ${m.course.title}` : ''} • Uploaded by {m.uploadedBy?.name}</div>
            </div>
            <div>
              <a className="btn btn-sm btn-outline-primary" href={`${uploadsBase}/${m.filename}`} target="_blank" rel="noreferrer">Open PDF</a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

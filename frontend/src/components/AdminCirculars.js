import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function AdminCirculars(){
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [list, setList] = useState([]);

  useEffect(()=>{ fetchList(); }, []);
  const fetchList = async ()=>{
    try{ const res = await api.get('/student/circulars'); setList(res.data || []); }catch(err){ console.error(err); }
  }

  const submit = async ()=>{
    if (!title || !body) return alert('Enter title and body');
    try{
      await api.post('/admin/circulars', { title, body });
      setTitle(''); setBody('');
      fetchList();
    }catch(err){ alert('Error posting circular'); }
  }

  return (
    <div className="container mt-3">
      <div className="card p-3 mb-3">
        <h5>Post Circular</h5>
        <input className="form-control mb-2" placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
        <textarea className="form-control mb-2" placeholder="Body" value={body} onChange={e=>setBody(e.target.value)} />
        <button className="btn btn-primary" onClick={submit}>Post</button>
      </div>

      <h6>Existing Circulars</h6>
      <ul className="list-group">
        {list.map(c=> (
          <li key={c._id} className="list-group-item">
            <div style={{fontWeight:600}}>{c.title}</div>
            <div className="text-muted" style={{fontSize:13}}>{c.body}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}

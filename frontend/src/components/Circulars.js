import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function Circulars(){
  const [circulars, setCirculars] = useState([]);

  useEffect(()=>{ fetch(); }, []);
  const fetch = async ()=>{
    try{ const res = await api.get('/student/circulars'); setCirculars(res.data || []); }catch(err){ console.error(err); }
  }

  return (
    <div className="container mt-3">
      <h5>Circulars / Announcements</h5>
      {circulars.length===0 && <div className="text-muted">No circulars yet.</div>}
      <ul className="list-group mt-2">
        {circulars.map(c=> (
          <li key={c._id} className="list-group-item">
            <div className="d-flex justify-content-between">
              <div>
                <div style={{fontWeight:600}}>{c.title}</div>
                <div className="text-muted" style={{fontSize:13}}>{c.body}</div>
              </div>
              <div className="text-muted" style={{fontSize:11}}>{new Date(c.createdAt).toLocaleString()}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

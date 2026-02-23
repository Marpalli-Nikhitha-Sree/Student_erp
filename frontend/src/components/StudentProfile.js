import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function StudentProfile(){
  const [user, setUser] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name:'', rollNumber:'', phone:'' });
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(()=>{
    let mounted = true;
    api.get('/auth/me').then(res => { if (mounted) { setUser(res.data); setForm({ name: res.data.name || '', rollNumber: res.data.rollNumber || '', phone: res.data.phone || '' }); } }).catch(err=>{ console.error(err); }).finally(()=> mounted = false);
    return ()=> mounted = false;
  },[]);

  if (!user) return <div className="container mt-4">Loading profile...</div>;

  const save = async ()=>{
    setMsg(''); setSaving(true);
    try{
      const res = await api.put('/student/profile', form);
      setUser(res.data);
      setEditing(false);
      setMsg('Saved');
    }catch(err){ console.error(err); setMsg(err?.response?.data?.msg || 'Save failed'); }
    finally{ setSaving(false); }
  }

  return (
    <div className="container mt-4" style={{maxWidth:600}}>
      <h3>Profile</h3>
      {msg && <div className="alert alert-info">{msg}</div>}
      <div className="card p-3">
        <div className="mb-3">
          <label className="form-label">Username (email)</label>
          <input className="form-control" value={user.email} readOnly />
        </div>
        <div className="mb-3">
          <label className="form-label">Name</label>
          <input className="form-control" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} readOnly={!editing} />
        </div>
        <div className="mb-3">
          <label className="form-label">Roll Number</label>
          <input className="form-control" value={form.rollNumber} onChange={e=>setForm({...form,rollNumber:e.target.value})} readOnly={!editing} />
        </div>
        <div className="mb-3">
          <label className="form-label">Phone</label>
          <input className="form-control" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} readOnly={!editing} />
        </div>
        <div>
          {!editing ? (
            <button className="btn btn-primary" onClick={()=>setEditing(true)}>Edit</button>
          ) : (
            <>
              <button className="btn btn-success me-2" onClick={save} disabled={saving}>{saving? 'Saving...':'Save'}</button>
              <button className="btn btn-secondary" onClick={()=>{ setEditing(false); setForm({ name: user.name||'', rollNumber: user.rollNumber||'', phone: user.phone||'' }); }}>Cancel</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

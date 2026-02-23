import React, { useEffect, useState } from 'react';
import api from '../services/api';
import AttendanceSummary from './AttendanceSummary';

export default function StudentAttendance(){
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    let mounted = true;
    api.get('/student/attendance').then(res => { if (mounted) setRecords(res.data || []); }).catch(()=>{ if (mounted) setRecords([]); }).finally(()=>{ if (mounted) setLoading(false); });
    return () => mounted = false;
  },[]);

  return (
    <div className="container mt-4">
      <h3>Your Attendance</h3>
      <div className="row">
        <div className="col-md-8">
          {loading && <div className="p-3">Loading attendance...</div>}
          {!loading && records.length===0 && <div className="alert alert-warning">No attendance records found.</div>}
          <ul className="list-group">
            {records.map(r => (
              <li key={r._id} className="list-group-item">
                <div><strong>{r.course?.code} - {r.course?.title}</strong></div>
                <div className="text-muted">Date: {new Date(r.date).toLocaleDateString()}</div>
              </li>
            ))}
          </ul>
        </div>
        <div className="col-md-4">
          <AttendanceSummary />
        </div>
      </div>
    </div>
  )
}

import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function AttendanceSummary(){
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    let mounted = true;
    api.get('/student/attendance/summary').then(res => { if (mounted) setSummary(res.data); }).catch(err=>{ console.error(err); }).finally(()=>{ if (mounted) setLoading(false); });
    return ()=> mounted = false;
  },[]);

  if (loading) return <div className="p-3">Loading attendance summary...</div>;
  if (!summary) return <div className="p-3">No attendance data.</div>;

  return (
    <div className="card p-3 mb-3">
      <h5>Attendance Summary</h5>
      <div>Total Sessions: <strong>{summary.total}</strong></div>
      <div>Present: <strong>{summary.present}</strong></div>
      <div>Percentage: <strong>{summary.percent}%</strong></div>
      {summary.perCourse && summary.perCourse.length>0 && (
        <div className="mt-3">
          <h6>By Course</h6>
          <ul className="list-group">
            {summary.perCourse.map(pc=> (
              <li key={pc.course?._id || Math.random()} className="list-group-item d-flex justify-content-between align-items-center">
                <div>{pc.course?.code || pc.course?.title || 'Course'}</div>
                <div>{pc.present}/{pc.total} ({Math.round((pc.present/Math.max(1,pc.total))*100)}%)</div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

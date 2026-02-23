import React, { useState } from 'react';

const TIMETABLE = {
  MONDAY: [
    { time: '9:10-11:10 AM', subject: 'EAD LAB/CN LAB' },
    { time: '11:15 AM-12:15 PM', subject: 'FLAT' },
    { time: '1:00 PM-2:00 PM', subject: 'ML' },
    { time: '2:00 PM-3:05 PM', subject: 'PE-2' },
    { time: '3:05 PM-4:05 PM', subject: 'SE' }
  ],
  TUESDAY: [
    { time: '9:10-11:10 AM', subject: 'ML LAB/CT LAB' },
    { time: '11:15 AM-12:15 PM', subject: 'EAD' },
    { time: '1:00 PM-2:00 PM', subject: 'CN' },
    { time: '2:00 PM-4:05 PM', subject: 'CC LAB/LIBRARY/SPORTS' }
  ],
  WEDNESDAY: [
    { time: '9:10-10:10 AM', subject: 'PE-2' },
    { time: '10:10 AM-11:10 AM', subject: 'EAD' },
    { time: '11:15 AM-1:00 PM', subject: 'ML LAB/CT LAB' },
    { time: '1:00 PM-2:00 PM', subject: 'CN' },
    { time: '2:00 PM-3:05 PM', subject: 'SE' },
    { time: '3:05 PM-4:05 PM', subject: 'ML' }
  ],
  THURSDAY: [
    { time: '9:10-10:10 AM', subject: 'FLAT' },
    { time: '10:10 AM-11:10 AM', subject: 'CN' },
    { time: '11:15 AM-1:00 PM', subject: 'EAD LAB/CN LAB' },
    { time: '1:00 PM-2:00 PM', subject: 'ML' },
    { time: '2:00 PM-3:05 PM', subject: 'EAD LAB/CN LAB' },
    { time: '3:05 PM-4:05 PM', subject: 'EAD' }
  ],
  FRIDAY: [
    { time: '9:10-10:10 AM', subject: 'SE' },
    { time: '10:10 AM-12:15 PM', subject: 'CC LAB/LIBRARY/SPORTS' },
    { time: '1:00 PM-2:00 PM', subject: 'PE-2' },
    { time: '2:00 PM-3:05 PM', subject: 'FLAT' },
    { time: '3:05 PM-4:05 PM', subject: 'CN' }
  ],
  SATURDAY: [
    { time: '9:10 AM-10:10 AM', subject: 'MENTORING' }
  ]
};

const DAYS = Object.keys(TIMETABLE);

export default function StudentTimetable(){
  const today = new Date().toLocaleDateString('en-US',{ weekday: 'long' }).toUpperCase();
  const defaultDay = DAYS.includes(today) ? today : 'MONDAY';
  const [day, setDay] = useState(defaultDay);

  return (
    <div className="container mt-4">
      <h3>Timetable</h3>
      <div className="row">
        <div className="col-md-8">
          <div className="mb-3">
            <label className="form-label">Select Day</label>
            <select className="form-select" value={day} onChange={e=>setDay(e.target.value)}>
              {DAYS.map(d=> <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">{day}</h5>
              <ul className="list-group list-group-flush">
                {(TIMETABLE[day] || []).map((slot,idx)=> (
                  <li key={idx} className="list-group-item d-flex justify-content-between align-items-center">
                    <div>
                      <div style={{fontWeight:700}}>{slot.subject}</div>
                      <div className="text-muted small">{slot.time}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        {/* Attendance summary removed from timetable page — moved to Student Attendance page per UX */}
      </div>
    </div>
  );
}

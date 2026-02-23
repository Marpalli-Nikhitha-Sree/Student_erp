import React from 'react';
import DashboardGrid from './DashboardGrid';
import { useNavigate } from 'react-router-dom';

export default function FacultyDashboard(){
  const navigate = useNavigate();

  return (
    <div className="container mt-4">
      <h3>Faculty Dashboard</h3>
      <div className="mb-3 text-muted">Select a section below to manage it.</div>
      <DashboardGrid items={[
        { title: 'Mark Attendance', icon: '🗒️', bg:'#fff7ed', onClick: ()=>navigate('/faculty/attendance') },
        { title: 'Quizzes', icon: '❓', bg:'#eef2ff', onClick: ()=>navigate('/faculty/quizzes') },
        { title: 'Materials', icon: '📁', bg:'#fff0f6', onClick: ()=>navigate('/faculty/materials') },
        { title: 'Circulars', icon: '📢', bg:'#fff3cd', onClick: ()=>navigate('/faculty/circulars') },
      ]} />
    </div>
  );
}

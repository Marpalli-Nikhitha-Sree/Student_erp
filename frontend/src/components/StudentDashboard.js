import React, { useEffect, useState } from 'react';
import api from '../services/api';
import DashboardGrid from './DashboardGrid';
import { useNavigate } from 'react-router-dom';

export default function StudentDashboard(){
  const [quizzes, setQuizzes] = useState([]);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  useEffect(()=>{ fetchQuizzes(); fetchSubs(); }, []);
  const navigate = useNavigate();
  const fetchQuizzes = async ()=>{ try{ const res = await api.get('/student/quizzes'); setQuizzes(res.data || []); }catch(err){} }
  const fetchSubs = async ()=>{ try{ const res = await api.get('/student/submissions'); setSubmissions(res.data || []); }catch(err){} }

  const start = (q)=>{ setSelected(q); setAnswers(Array(q.questions.length).fill(null)); }
  const submit = async ()=>{
    try{
      const res = await api.post(`/student/quizzes/${selected._id}/submit`, { answers });
      alert('Submitted. Score: '+res.data.score);
      setSelected(null);
      fetchSubs();
    }catch(err){ alert('Error'); }
  }

  return (
    <div className="container mt-4">
      <h3>Student Dashboard</h3>
      <DashboardGrid items={[
        { title:'Attendance', icon:'✅', bg:'#fff7ed', onClick: ()=>navigate('/student/attendance') },
        { title:'Quizzes', icon:'❓', bg:'#eef2ff', onClick: ()=>navigate('/student/quizzes') },
        { title:'Timetable', icon:'📅', bg:'#f0fff4', onClick: ()=>navigate('/student/timetable') },
  { title:'Course Materials', icon:'📚', bg:'#eef2ff', onClick: ()=>navigate('/student/materials') },
        { title:'Profile', icon:'👤', bg:'#fff0f6', onClick: ()=>navigate('/student/profile') },
        { title:'Circulars', icon:'📢', bg:'#fff3cd', onClick: ()=>navigate('/student/circulars') },
      ]} />
      {/* Dashboard only shows tiles. Click a tile to open that feature page. */}
    </div>
  )
}

import React, { useEffect, useState } from 'react';
import api from '../services/api';
import AdminCirculars from './AdminCirculars';
import DashboardGrid from './DashboardGrid';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard(){
  const [stats, setStats] = useState(null);
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({ code: '', title: '', description: '' });
  const [students, setStudents] = useState([]);
  const [studentForm, setStudentForm] = useState({ name: '', email: '', password: '' });
  const [editingStudentId, setEditingStudentId] = useState(null);

  useEffect(()=>{ fetchStats(); }, []);
  const navigate = useNavigate();
  const fetchStats = async ()=>{
    try{ const res = await api.get('/admin/stats'); setStats(res.data); }catch(err){/* ignore */}
  }
  const fetchCourses = async ()=>{
    try{ const res = await api.get('/admin/courses'); setCourses(res.data || []); }catch(err){/* ignore */}
  }
  const fetchStudents = async ()=>{
    try{ const res = await api.get('/admin/students'); setStudents(res.data || []); }catch(err){/* ignore */}
  }
  const addCourse = async ()=>{
    try{ await api.post('/admin/courses', form); fetchCourses(); setForm({code:'',title:'',description:''}); }catch(err){alert('error');}
  }
  
  const addOrUpdateStudent = async ()=>{
    try{
      if (editingStudentId) {
        await api.put(`/admin/students/${editingStudentId}`, studentForm);
      } else {
        await api.post('/admin/students', studentForm);
      }
      setStudentForm({ name: '', email: '', password: '' });
      setEditingStudentId(null);
      fetchStudents();
    }catch(err){ alert(err.response?.data?.msg || 'Error'); }
  };

  const editStudent = (s)=>{
    setEditingStudentId(s._id);
    setStudentForm({ name: s.name, email: s.email, password: '' });
  };

  const deleteStudent = async (id)=>{
    if (!confirm('Delete this student?')) return;
    try{ await api.delete(`/admin/students/${id}`); fetchStudents(); }catch(err){ alert('Error'); }
  };

  return (
    <div className="container mt-4">
      <h3>Admin Dashboard</h3>
      <div className="mb-3 text-muted">Select a section below to manage it.</div>
      <DashboardGrid items={[
        { title: 'Circulars', icon: '📢', bg:'#fff3cd', onClick: ()=>navigate('/admin/circulars') },
        { title: 'Courses', icon: '📚', bg:'#e7f3ff', onClick: ()=>navigate('/admin/courses') },
        { title: 'Faculty', icon: '👩‍🏫', bg:'#f0fff4', onClick: ()=>navigate('/admin/faculty') },
        { title: 'Students', icon: '👩‍🎓', bg:'#f0f0f5', onClick: ()=>navigate('/admin/students') },
      ]} />
    </div>
  )
}

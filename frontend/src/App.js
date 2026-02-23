import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Landing from './components/Landing';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import FacultyDashboard from './components/FacultyDashboard';
import StudentDashboard from './components/StudentDashboard';
import AdminCirculars from './components/AdminCirculars';
import AdminCourses from './components/AdminCourses';
import AdminStudents from './components/AdminStudents';
import AdminFaculty from './components/AdminFaculty';
import Circulars from './components/Circulars';
import FacultyAttendance from './components/FacultyAttendance';
import StudentAttendance from './components/StudentAttendance';
import FacultyQuizzes from './components/FacultyQuizzes';
import FacultyMaterials from './components/FacultyMaterials';
import StudentQuizzes from './components/StudentQuizzes';
import StudentTimetable from './components/StudentTimetable';
import StudentMaterials from './components/StudentMaterials';
import StudentProfile from './components/StudentProfile';

function App(){
  return (
    <div>
      <Routes>
        <Route path="/" element={<Landing/>} />
        <Route path="/login/:role" element={<Login/>} />
        <Route path="/admin" element={<AdminDashboard/>} />
        <Route path="/admin/circulars" element={<AdminCirculars/>} />
        <Route path="/admin/courses" element={<AdminCourses/>} />
  <Route path="/admin/faculty" element={<AdminFaculty/>} />
        <Route path="/admin/students" element={<AdminStudents/>} />
        <Route path="/faculty" element={<FacultyDashboard/>} />
        <Route path="/student" element={<StudentDashboard/>} />
    <Route path="/student/circulars" element={<Circulars/>} />
  <Route path="/student/attendance" element={<StudentAttendance/>} />
    <Route path="/student/timetable" element={<StudentTimetable/>} />
  <Route path="/student/courses" element={<StudentMaterials/>} />
  <Route path="/student/profile" element={<StudentProfile/>} />
  <Route path="/faculty/attendance" element={<FacultyAttendance/>} />
  <Route path="/faculty/quizzes" element={<FacultyQuizzes/>} />
  <Route path="/student/quizzes" element={<StudentQuizzes/>} />
  <Route path="/faculty/materials" element={<FacultyMaterials/>} />
  <Route path="/student/materials" element={<StudentMaterials/>} />
        <Route path="/faculty/circulars" element={<Circulars/>} />
      </Routes>
    </div>
  )
}

export default App;

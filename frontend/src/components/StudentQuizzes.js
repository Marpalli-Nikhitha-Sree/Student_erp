import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function StudentQuizzes(){
  const [quizzes, setQuizzes] = useState([]);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [msg, setMsg] = useState('');
  const [index, setIndex] = useState(0); // current question index for paged UI

  useEffect(()=>{ fetchList(); }, []);

  const fetchList = async ()=>{
    try{ const res = await api.get('/student/quizzes'); setQuizzes(res.data || []); }catch(err){ console.error(err); }
  }

  const start = (q)=>{ setSelected(q); setAnswers(Array(q.questions.length).fill(null)); setMsg(''); setIndex(0); }

  const setAnswer = (qidx, val) => { const a = [...answers]; a[qidx]=val; setAnswers(a); }

  const next = ()=>{
    // require answer for current question before moving next
    if (answers[index] === null) { setMsg('Please select an option to proceed'); return; }
    setMsg('');
    if (index < selected.questions.length - 1) setIndex(index+1);
  }

  const prev = ()=>{ setMsg(''); if (index>0) setIndex(index-1); }

  const submit = async ()=>{
    // require all answers
    if (answers.some(a=>a===null)) { setMsg('Please answer all questions before submitting'); return; }
    try{
      const res = await api.post(`/student/quizzes/${selected._id}/submit`, { answers });
      setMsg('Submitted. Score: '+res.data.score);
      setSelected(null);
      fetchList();
    }catch(err){ console.error(err); setMsg('Error submitting'); }
  }

  return (
    <div className="container mt-4">
      <h3>Quizzes</h3>
      {msg && <div className="alert alert-info">{msg}</div>}
      {!selected ? (
        <div className="row">
          {quizzes.map(q=> (
            <div key={q._id} className="col-md-6 mb-3">
              <div className="card">
                <div className="card-body d-flex justify-content-between align-items-center">
                  <div>
                    <h5 className="card-title">{q.title}</h5>
                    <div className="text-muted">Questions: {q.questions.length}</div>
                  </div>
                  <div>
                    <button className="btn btn-primary" onClick={()=>start(q)}>Attempt</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div>
          <h5>{selected.title}</h5>
          <div className="card p-3 mb-3">
            <div><strong>Question {index+1} of {selected.questions.length}</strong></div>
            <div className="mt-2 mb-3"><strong>{selected.questions[index].question || selected.questions[index].text}</strong></div>
            <div>
              {(selected.questions[index].options || []).map((opt,i)=> (
                <div key={i} className="form-check mb-2">
                  <input className="form-check-input" type="radio" name={`q${index}`} checked={answers[index]===i} onChange={()=>setAnswer(index,i)} />
                  <label className="form-check-label">{opt}</label>
                </div>
              ))}
            </div>
            <div className="mt-3 d-flex justify-content-between">
              <div>
                <button className="btn btn-secondary me-2" onClick={prev} disabled={index===0}>Prev</button>
                <button className="btn btn-secondary" onClick={next} disabled={index===selected.questions.length-1}>Next</button>
              </div>
              <div>
                <button className="btn btn-success me-2" onClick={submit}>Submit</button>
                <button className="btn btn-outline-secondary" onClick={()=>setSelected(null)}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

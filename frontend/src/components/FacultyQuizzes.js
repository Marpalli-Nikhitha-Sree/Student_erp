import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function FacultyQuizzes(){
  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState([]);
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('info'); // info | success | danger
  const [quizzes, setQuizzes] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [listLoading, setListLoading] = useState(true);

  useEffect(()=>{
    if (questions.length===0) addQuestion();
    fetchList();
  },[]);

  const fetchList = async ()=>{
    setListLoading(true);
    try{
      const res = await api.get('/faculty/quizzes');
      setQuizzes(res.data || []);
    } catch (err) {
      console.error('Error fetching quizzes', err);
      const message = err?.response?.data?.msg || err.message || 'Unknown error';
      setMsgType('danger'); setMsg(`Error loading quizzes: ${message}`);
    } finally {
      setListLoading(false);
    }
  }

  const addQuestion = () => {
    setQuestions(prev => [...prev, { text: '', options: ['',''], correctIndex: 0 }]);
  }

  const removeQuestion = (i) => setQuestions(q => q.filter((_,idx)=>idx!==i));

  const setQuestionText = (i, val) => setQuestions(q => q.map((qq,idx)=> idx===i ? { ...qq, text: val } : qq));

  const addOption = (i) => setQuestions(q => q.map((qq,idx)=> idx===i ? { ...qq, options: [...qq.options,''] } : qq));

  const setOptionText = (qi, oi, val) => setQuestions(q => q.map((qq,idx)=> idx===qi ? { ...qq, options: qq.options.map((op,j)=> j===oi? val: op) } : qq));

  const removeOption = (qi, oi) => setQuestions(q => q.map((qq,idx)=> {
    if (idx!==qi) return qq;
    if (qq.options.length <= 2) return qq; // keep at least 2 options
    const newOptions = qq.options.filter((_,j)=> j!==oi);
    let newCorrect = qq.correctIndex;
    if (newCorrect === oi) newCorrect = 0;
    else if (newCorrect > oi) newCorrect = newCorrect - 1;
    newCorrect = Math.max(0, Math.min(newCorrect, newOptions.length-1));
    return { ...qq, options: newOptions, correctIndex: newCorrect };
  }));

  const setCorrect = (qi, oi) => setQuestions(q => q.map((qq,idx)=> idx===qi ? { ...qq, correctIndex: oi } : qq));

  const submit = async e => {
    e.preventDefault();
    setMsg('');
    if (!title) { setMsgType('danger'); return setMsg('Please add a title'); }
    // validate each question
    for (let i=0;i<questions.length;i++){
      const q = questions[i];
      if (!q.text || !q.text.trim()) { setMsgType('danger'); return setMsg(`Question ${i+1} needs text`); }
      if (!q.options || q.options.length < 2) { setMsgType('danger'); return setMsg(`Question ${i+1} needs at least 2 options`); }
      if (q.options.some(op=>!op || !op.trim())) { setMsgType('danger'); return setMsg(`All options for question ${i+1} must be non-empty`); }
      if (typeof q.correctIndex !== 'number' || q.correctIndex < 0 || q.correctIndex >= q.options.length) { setMsgType('danger'); return setMsg(`Question ${i+1} has invalid correct answer`); }
    }

    setLoading(true);
    try {
      const payload = { title, questions: questions.map(q=>({ question: q.text, options: q.options, correctIndex: q.correctIndex })) };
      if (editingId) {
        await api.put(`/faculty/quizzes/${editingId}`, payload);
        setMsgType('success'); setMsg('Quiz updated');
      } else {
        await api.post('/faculty/quizzes', payload);
        setMsgType('success'); setMsg('Quiz created');
      }
      setTitle(''); setQuestions([]); addQuestion(); setEditingId(null);
      await fetchList();
    } catch (err) {
      console.error(err); setMsgType('danger'); setMsg('Error saving quiz');
    } finally { setLoading(false); }
    // auto-clear success after a few seconds
    if (msgType === 'success') setTimeout(()=> setMsg(''), 3500);
  }

  const edit = (q) => {
    setEditingId(q._id);
    setTitle(q.title || '');
    // questions in model use {question,options,correctIndex} and our UI uses {text,options,correctIndex}
    const mapped = (q.questions||[]).map(qq => ({ text: qq.question || qq.text || '', options: qq.options||[], correctIndex: qq.correctIndex||0 }));
    setQuestions(mapped.length ? mapped : [{ text:'', options:['',''], correctIndex:0 }]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const remove = async (id) => {
    if (!confirm('Delete this quiz?')) return;
    setLoading(true);
    try{ await api.delete(`/faculty/quizzes/${id}`); await fetchList(); setMsgType('success'); setMsg('Deleted'); }catch(err){ console.error(err); setMsgType('danger'); setMsg('Error deleting'); } finally{ setLoading(false); }
    setTimeout(()=> setMsg(''), 3000);
  }

  return (
    <div className="container mt-4">
      <h3>Create Quiz (Poll-style)</h3>
      {msg && <div className={`alert alert-${msgType}`}>{msg}</div>}
  <form onSubmit={submit}>
        <div className="mb-3">
          <label className="form-label">Quiz Title</label>
          <input className="form-control" value={title} onChange={e=>setTitle(e.target.value)} />
        </div>
        {questions.map((q,qi)=> (
          <div key={qi} className="card mb-3">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <h6>Question {qi+1}</h6>
                <div>
                  <button type="button" className="btn btn-sm btn-danger me-2" onClick={()=>removeQuestion(qi)} disabled={questions.length<=1}>Remove</button>
                </div>
              </div>
              <div className="mb-2">
                <textarea className="form-control" placeholder="Question text" value={q.text} onChange={e=>setQuestionText(qi,e.target.value)} />
              </div>
              <div>
                {q.options.map((opt,oi)=> (
                  <div key={oi} className="input-group mb-2">
                    <div className="input-group-text">
                      <input type="radio" name={`correct-${qi}`} checked={q.correctIndex===oi} onChange={()=>setCorrect(qi,oi)} />
                    </div>
                    <input className="form-control" value={opt} onChange={e=>setOptionText(qi,oi,e.target.value)} placeholder={`Option ${oi+1}`} />
                    <button type="button" className="btn btn-outline-danger" onClick={()=>removeOption(qi,oi)} disabled={q.options.length<=2}>✕</button>
                  </div>
                ))}
                <button type="button" className="btn btn-sm btn-link" onClick={()=>addOption(qi)}>+ Add option</button>
              </div>
            </div>
          </div>
        ))}
        <div className="mb-3">
          <button type="button" className="btn btn-secondary me-2" onClick={addQuestion}>+ Add question</button>
          <button className="btn btn-primary" disabled={loading}>{loading? 'Saving...' : (editingId? 'Update Quiz' : 'Create Quiz')}</button>
        </div>
      </form>
      <hr />
      <h5>Your Quizzes</h5>
  {listLoading && <div className="text-muted">Loading quizzes...</div>}
  {!listLoading && quizzes.length===0 && <div className="text-muted">No quizzes yet.</div>}
      <div className="list-group">
        {quizzes.map(q=> (
          <div key={q._id} className="list-group-item d-flex justify-content-between align-items-center">
            <div>
              <strong>{q.title}</strong>
              <div className="text-muted">Questions: {q.questions?.length||0}</div>
            </div>
            <div>
              <button className="btn btn-sm btn-outline-primary me-2" onClick={()=>edit(q)}>Edit</button>
              <button className="btn btn-sm btn-danger" onClick={()=>remove(q._id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

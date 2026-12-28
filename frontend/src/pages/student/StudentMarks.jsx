import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { PageHeader, Skeleton, EmptyState, GradeBadge, ProgressBar } from '../../components/shared/UI';

export default function StudentMarks() {
  const [bySubject, setBySubject] = useState({});
  const [average,   setAverage]   = useState(0);
  const [loading,   setLoading]   = useState(true);
  const [term,      setTerm]      = useState('');

  useEffect(() => {
    setLoading(true);
    api.get('/student/marks', { params: { term } })
      .then(r => { setBySubject(r.data.bySubject); setAverage(r.data.average); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [term]);

  const subjects = Object.keys(bySubject);

  return (
    <div>
      <PageHeader title="My Marks" subtitle="Academic performance by subject" badge={{ text:'ACADEMIC', color:'purple' }} />

      <div className="filter-row">
        <select value={term} onChange={e=>setTerm(e.target.value)} className="input" style={{width:'140px'}}>
          <option value="">All Terms</option>
          {['Term 1','Term 2','Term 3','Annual'].map(t=><option key={t}>{t}</option>)}
        </select>
        {average > 0 && (
          <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:'0.5rem' }}>
            <span style={{ fontSize:'0.8rem', color:'#64748b', fontFamily:"'JetBrains Mono',monospace" }}>Overall Average:</span>
            <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'1.25rem', color: average>=80?'#34d399':average>=60?'#00e5ff':'#fbbf24' }}>{average}%</span>
          </div>
        )}
      </div>

      {loading ? <Skeleton lines={5} /> : subjects.length===0 ? (
        <EmptyState icon="📚" title="No marks yet" subtitle="Your marks will appear here once uploaded by your teacher" />
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          {subjects.map(subject => {
            const mList = bySubject[subject];
            const avg = mList.length
              ? (mList.reduce((s,m)=>s+(m.obtainedMarks/m.maxMarks)*100,0)/mList.length).toFixed(1)
              : 0;
            const c = avg>=80?'green':avg>=60?'cyan':'amber';
            return (
              <div key={subject} className="card card-glow" style={{ overflow:'hidden' }}>
                {/* Subject header */}
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0.875rem 1.25rem', borderBottom:'1px solid rgba(255,255,255,0.05)', background:'rgba(255,255,255,0.02)' }}>
                  <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, color:'#f1f5f9' }}>{subject}</h3>
                  <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
                    <span style={{ fontSize:'0.8rem', color:'#64748b', fontFamily:"'JetBrains Mono',monospace" }}>Avg {avg}%</span>
                    <div style={{ width:'80px' }}><ProgressBar value={avg} max={100} color={c} /></div>
                  </div>
                </div>
                {/* Exam rows */}
                {mList.map(m => {
                  const p = ((m.obtainedMarks/m.maxMarks)*100).toFixed(0);
                  const mhex = p>=80?'#34d399':p>=60?'#00e5ff':'#fbbf24';
                  return (
                    <div key={m._id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0.75rem 1.25rem', borderBottom:'1px solid rgba(255,255,255,0.03)' }}>
                      <div>
                        <p style={{ fontSize:'0.875rem', color:'#f1f5f9' }}>{m.examType}</p>
                        <p style={{ fontSize:'0.72rem', color:'#64748b' }}>{m.term} · {new Date(m.examDate).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}</p>
                      </div>
                      <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
                        <div style={{ textAlign:'right' }}>
                          <p style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.9rem', color:'#f1f5f9' }}>
                            {m.obtainedMarks}<span style={{color:'#475569'}}>/{m.maxMarks}</span>
                          </p>
                          <p style={{ fontSize:'0.72rem', fontFamily:"'JetBrains Mono',monospace", color:mhex }}>{p}%</p>
                        </div>
                        <GradeBadge grade={m.grade} />
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

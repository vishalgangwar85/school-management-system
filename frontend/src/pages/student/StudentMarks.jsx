import React, { useEffect, useState } from 'react';
import { FiFileText, FiPrinter } from 'react-icons/fi';
import api from '../../utils/api';
import { PageHeader, Skeleton, EmptyState, GradeBadge, ProgressBar, Modal } from '../../components/shared/UI';

export default function StudentMarks() {
  const [tab,       setTab]       = useState('subjects');
  const [bySubject, setBySubject] = useState({});
  const [average,   setAverage]   = useState(0);
  const [results,   setResults]   = useState({ student: null, terms: [] });
  const [reportCard, setReportCard] = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [term,      setTerm]      = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get('/student/marks', { params: { term } }),
      api.get('/student/results'),
    ])
      .then(([mRes, rRes]) => {
        setBySubject(mRes.data.bySubject || {});
        setAverage(mRes.data.average || 0);
        setResults(rRes.data?.data || { student: null, terms: [] });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [term]);

  const subjects = Object.keys(bySubject);

  return (
    <div>
      <PageHeader title="Marks & Report Cards" subtitle="Subject-wise marks and official term results" badge={{ text:'ACADEMIC', color:'purple' }} />

      <div className="tabs" style={{ marginBottom: '1rem' }}>
        <button type="button" className={`tab-btn ${tab==='subjects'?'active':''}`} onClick={()=>setTab('subjects')}>Subject Marks</button>
        <button type="button" className={`tab-btn ${tab==='reportCards'?'active':''}`} onClick={()=>setTab('reportCards')}>Term Report Cards ({results.terms?.length || 0})</button>
      </div>

      {tab === 'subjects' && (
      <div className="filter-row">
        <select value={term} onChange={e=>setTerm(e.target.value)} className="input" style={{width:'140px'}}>
          <option value="">All Terms</option>
          {['Term 1','Term 2','Term 3','Half-Yearly','Annual'].map(t=><option key={t}>{t}</option>)}
        </select>
        {average > 0 && (
          <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:'0.5rem' }}>
            <span style={{ fontSize:'0.8rem', color:'#64748b', fontFamily:"'JetBrains Mono',monospace" }}>Overall Average:</span>
            <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'1.25rem', color: average>=80?'#34d399':average>=60?'#00e5ff':'#fbbf24' }}>{average}%</span>
          </div>
        )}
      </div>
      )}

      {loading ? <Skeleton lines={5} /> : tab === 'reportCards' ? (
        !results.terms || results.terms.length === 0 ? (
          <EmptyState icon="🎓" title="No term results available" subtitle="Official report cards appear once marks are entered for an examination term" />
        ) : (
          <div className="page-grid grid-2">
            {results.terms.map((t) => {
              const g = t.percentage >= 90 ? 'A+' : t.percentage >= 80 ? 'A' : t.percentage >= 70 ? 'B+' : t.percentage >= 60 ? 'B' : t.percentage >= 50 ? 'C' : t.percentage >= 33 ? 'D' : 'F';
              return (
              <div key={t.label} className="card card-glow" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <div>
                    <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: '#f1f5f9' }}>{t.label} Report Card</h3>
                    <p style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{t.subjects?.length || 0} Subject Records</p>
                  </div>
                  <GradeBadge grade={g} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', borderRadius: '0.6rem', background: 'rgba(255,255,255,0.03)', marginBottom: '0.85rem' }}>
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Total Marks</div>
                    <strong style={{ color: '#f1f5f9', fontFamily: "'JetBrains Mono',monospace" }}>{t.totalObtained} / {t.totalMax}</strong>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Percentage</div>
                    <strong style={{ color: '#00e5ff', fontSize: '1.1rem' }}>{t.percentage}%</strong>
                  </div>
                </div>
                <button type="button" className="btn btn-primary btn-sm" style={{ width: '100%' }} onClick={() => setReportCard({ ...t, overallGrade: g })}>
                  <FiFileText size={14} /> View / Print Report Card
                </button>
              </div>
              );
            })}
          </div>
        )
      ) : subjects.length===0 ? (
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

      <Modal isOpen={Boolean(reportCard)} onClose={() => setReportCard(null)} title={`${reportCard?.label || ''} Report Card`} size="lg">
        {reportCard && (
          <div>
            <div style={{ padding: '1rem', borderRadius: '0.75rem', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
                <div>
                  <strong style={{ color: '#f1f5f9', fontSize: '1rem' }}>EduMatrix Pro — Academic Statement of Marks</strong>
                  <p style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                    Student: {results.student?.user?.name || '—'} · Roll: {results.student?.rollNumber || '—'} · Class: {results.student?.class?.name || `${results.student?.grade || ''}-${results.student?.section || ''}`}
                  </p>
                </div>
                <GradeBadge grade={reportCard.overallGrade} />
              </div>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Subject</th><th>Exam</th><th>Obtained</th><th>Max</th><th>Grade</th></tr></thead>
                  <tbody>
                    {(reportCard.subjects || []).map((row, idx) => (
                      <tr key={`${row.subject}-${idx}`}>
                        <td style={{ fontWeight: 500, color: '#f1f5f9' }}>{row.subject}</td>
                        <td>{row.examType}</td>
                        <td>{row.obtainedMarks}</td>
                        <td>{row.maxMarks}</td>
                        <td><GradeBadge grade={row.grade} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.85rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.06)', fontSize: '0.85rem' }}>
                <span style={{ color: '#94a3b8' }}>Aggregate Total: <strong style={{ color: '#f1f5f9' }}>{reportCard.totalObtained} / {reportCard.totalMax}</strong></span>
                <span style={{ color: '#94a3b8' }}>Overall Percentage: <strong style={{ color: '#34d399' }}>{reportCard.percentage}%</strong></span>
              </div>
            </div>
            <div className="flex gap-3">
              <button type="button" className="btn btn-ghost flex-1" onClick={() => setReportCard(null)}>Close</button>
              <button type="button" className="btn btn-primary flex-1" onClick={() => window.print()}><FiPrinter size={14} /> Print Report Card</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

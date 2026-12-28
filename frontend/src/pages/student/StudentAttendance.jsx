import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { PageHeader, Skeleton, EmptyState, StatusBadge, ProgressBar } from '../../components/shared/UI';

export default function StudentAttendance() {
  const [records,  setRecords]  = useState([]);
  const [summary,  setSummary]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [month,    setMonth]    = useState('');
  const [year,     setYear]     = useState('');

  useEffect(() => {
    setLoading(true);
    api.get('/student/attendance', { params: { month, year } })
      .then(r => { setRecords(r.data.data); setSummary(r.data.summary); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [month, year]);

  const months = Array.from({length:12}, (_,i) => ({ val:i+1, label:new Date(2024,i).toLocaleString('default',{month:'long'}) }));
  const pct    = summary?.percentage || 0;
  const pctHex = pct >= 75 ? '#34d399' : pct >= 50 ? '#fbbf24' : '#f87171';

  return (
    <div>
      <PageHeader title="My Attendance" subtitle="Track your daily attendance record" badge={{ text:'RECORD', color:'green' }} />

      <div className="filter-row">
        <select value={month} onChange={e=>setMonth(e.target.value)} className="input" style={{width:'160px'}}>
          <option value="">All Months</option>
          {months.map(m=><option key={m.val} value={m.val}>{m.label}</option>)}
        </select>
        <select value={year} onChange={e=>setYear(e.target.value)} className="input" style={{width:'110px'}}>
          <option value="">All Years</option>
          {[2024,2025,2026].map(y=><option key={y}>{y}</option>)}
        </select>
      </div>

      {/* Summary card */}
      {summary && (
        <div className="card card-glow mb-5" style={{ padding:'1.25rem' }}>
          <div className="page-grid grid-4 mb-4">
            {[
              { l:'Present', v:summary.present, hex:'#34d399' },
              { l:'Absent',  v:summary.absent,  hex:'#f87171' },
              { l:'Late',    v:summary.late,     hex:'#fbbf24' },
              { l:'Total',   v:summary.total,    hex:'#f1f5f9' },
            ].map(s=>(
              <div key={s.l} style={{ textAlign:'center' }}>
                <p style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1.75rem', fontWeight:700, color:s.hex }}>{s.v}</p>
                <p style={{ fontSize:'0.72rem', color:'#64748b', fontFamily:"'JetBrains Mono',monospace", textTransform:'uppercase' }}>{s.l}</p>
              </div>
            ))}
          </div>
          <div>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.8rem', marginBottom:'0.375rem' }}>
              <span style={{ color:'#94a3b8' }}>Overall Attendance</span>
              <span style={{ fontFamily:"'JetBrains Mono',monospace", fontWeight:700, color:pctHex }}>{pct}%</span>
            </div>
            <ProgressBar value={pct} max={100} color={pct>=75?'green':pct>=50?'amber':'red'} />
          </div>
        </div>
      )}

      <div className="card card-glow">
        {loading ? <Skeleton /> : records.length===0 ? (
          <EmptyState icon="📅" title="No attendance records" subtitle="Attendance will appear here once your teacher marks it" />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Date</th><th>Day</th><th>Status</th><th>Remarks</th></tr></thead>
              <tbody>
                {records.map(r => (
                  <tr key={r._id}>
                    <td style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.8rem', color:'#cbd5e1' }}>
                      {new Date(r.date).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}
                    </td>
                    <td style={{ fontSize:'0.8rem', color:'#94a3b8' }}>
                      {new Date(r.date).toLocaleDateString('en-IN',{weekday:'long'})}
                    </td>
                    <td><StatusBadge status={r.status} /></td>
                    <td style={{ fontSize:'0.8rem', color:'#64748b' }}>{r.remarks||'—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

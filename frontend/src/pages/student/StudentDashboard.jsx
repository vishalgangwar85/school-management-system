import React, { useEffect, useState } from 'react';
import { FiCalendar, FiAward, FiDollarSign, FiTrendingUp } from 'react-icons/fi';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import api from '../../utils/api';
import { StatCard, Skeleton, GradeBadge, ProgressBar } from '../../components/shared/UI';
import { useAuth } from '../../context/AuthContext';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/student/dashboard')
      .then(r => setData(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton lines={7} />;

  const { student, stats, recentMarks } = data || {};
  const pct      = stats?.attendancePct || 0;
  const pctColor = pct >= 75 ? 'green' : pct >= 50 ? 'amber' : 'red';
  const pctHex   = pct >= 75 ? '#34d399' : pct >= 50 ? '#fbbf24' : '#f87171';

  const attChart = {
    labels: ['Present', 'Absent'],
    datasets: [{
      data: [stats?.attendancePresent || 0, (stats?.attendanceTotal || 0) - (stats?.attendancePresent || 0)],
      backgroundColor: ['rgba(16,185,129,0.85)', 'rgba(239,68,68,0.6)'],
      borderWidth: 0,
    }]
  };

  return (
    <div>
      {/* Welcome */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'0.25rem' }}>
          <h1 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1.5rem', fontWeight:700, color:'#f1f5f9' }}>
            Hey, {user?.name?.split(' ')[0]} 👋
          </h1>
          <span className="badge badge-pink">STUDENT</span>
        </div>
        <p style={{ color:'#64748b', fontSize:'0.875rem' }}>
          {student?.class?.name || ''}{student?.rollNumber ? ` · Roll: ` : ''}
          {student?.rollNumber && <span style={{ fontFamily:"'JetBrains Mono',monospace", color:'#00e5ff' }}>{student.rollNumber}</span>}
        </p>
      </div>

      {/* KPIs */}
      <div className="page-grid grid-4 mb-6">
        <StatCard icon={FiCalendar}   label="Attendance"   value={`${pct}%`}                                    color={pctColor} sub={`${stats?.attendancePresent}/${stats?.attendanceTotal} days`} />
        <StatCard icon={FiAward}      label="Exams Taken"  value={stats?.totalMarks ?? recentMarks?.length ?? 0} color="purple"   sub="recorded" />
        <StatCard icon={FiDollarSign} label="Fees Paid"    value={`₹${(stats?.paidFee||0).toLocaleString()}`}   color="green"    />
        <StatCard icon={FiTrendingUp} label="Fees Pending" value={`₹${(stats?.pendingFee||0).toLocaleString()}`} color="amber"    />
      </div>

      <div className="page-grid grid-2 mb-5">
        {/* Attendance donut */}
        <div className="card card-glow" style={{ padding:'1.25rem' }}>
          <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.95rem', color:'#f1f5f9', marginBottom:'0.25rem' }}>Attendance Overview</h3>
          <p style={{ fontSize:'0.75rem', color:'#64748b', marginBottom:'1rem' }}>Your overall attendance record</p>
          <div style={{ display:'flex', alignItems:'center', gap:'1.5rem', flexWrap:'wrap' }}>
            <div style={{ width:'140px', height:'140px', flexShrink:0 }}>
              <Doughnut data={attChart} options={{ cutout:'68%', plugins:{ legend:{ display:false } }, maintainAspectRatio:true }} />
            </div>
            <div style={{ flex:1 }}>
              <div style={{ marginBottom:'0.875rem' }}>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.8rem', marginBottom:'0.375rem' }}>
                  <span style={{ color:'#94a3b8' }}>Attendance Rate</span>
                  <span style={{ fontFamily:"'JetBrains Mono',monospace", fontWeight:700, color:pctHex }}>{pct}%</span>
                </div>
                <ProgressBar value={pct} max={100} color={pctColor} />
              </div>
              <div style={{ display:'flex', gap:'1.5rem' }}>
                <div>
                  <p style={{ fontSize:'1.1rem', fontWeight:700, color:'#34d399', fontFamily:"'Space Grotesk',sans-serif" }}>{stats?.attendancePresent || 0}</p>
                  <p style={{ fontSize:'0.72rem', color:'#64748b' }}>Present</p>
                </div>
                <div>
                  <p style={{ fontSize:'1.1rem', fontWeight:700, color:'#f87171', fontFamily:"'Space Grotesk',sans-serif" }}>{(stats?.attendanceTotal||0)-(stats?.attendancePresent||0)}</p>
                  <p style={{ fontSize:'0.72rem', color:'#64748b' }}>Absent</p>
                </div>
              </div>
              {pct < 75 && (
                <div style={{ marginTop:'0.75rem', padding:'0.5rem 0.75rem', background:'rgba(245,158,11,0.1)', borderRadius:'0.5rem', border:'1px solid rgba(245,158,11,0.2)' }}>
                  <p style={{ fontSize:'0.75rem', color:'#fbbf24' }}>⚠️ Below 75% minimum requirement</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent marks */}
        <div className="card card-glow" style={{ padding:'1.25rem' }}>
          <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.95rem', color:'#f1f5f9', marginBottom:'1rem' }}>Recent Marks</h3>
          {recentMarks?.length > 0 ? (
            <div style={{ display:'flex', flexDirection:'column', gap:'0.875rem' }}>
              {recentMarks.map(m => {
                const p = ((m.obtainedMarks / m.maxMarks) * 100).toFixed(0);
                const c = p>=80?'green':p>=60?'cyan':'amber';
                return (
                  <div key={m._id}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.3rem' }}>
                      <span style={{ fontSize:'0.85rem', fontWeight:500, color:'#cbd5e1' }}>{m.subject}</span>
                      <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                        <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'0.8rem', color:'#f1f5f9' }}>{m.obtainedMarks}<span style={{color:'#475569'}}>/{m.maxMarks}</span></span>
                        <GradeBadge grade={m.grade} />
                      </div>
                    </div>
                    <ProgressBar value={m.obtainedMarks} max={m.maxMarks} color={c} />
                    <p style={{ fontSize:'0.68rem', color:'#475569', marginTop:'0.2rem' }}>{m.examType} · {m.term}</p>
                  </div>
                );
              })}
            </div>
          ) : (
            <p style={{ fontSize:'0.8rem', color:'#475569', textAlign:'center', padding:'2rem 0' }}>No marks recorded yet</p>
          )}
        </div>
      </div>

      {/* Info */}
      {student && (
        <div className="card card-glow" style={{ padding:'1.25rem' }}>
          <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.95rem', color:'#f1f5f9', marginBottom:'1rem' }}>My Details</h3>
          <div className="page-grid grid-4">
            {[
              { l:'Grade', v:`${student.grade}-${student.section}` },
              { l:'Parent', v:student.parentName||'—' },
              { l:'Phone', v:student.phone||'—' },
              { l:'Admitted', v:student.admissionDate?new Date(student.admissionDate).getFullYear():'—' },
            ].map(d => (
              <div key={d.l}>
                <p style={{ fontSize:'0.68rem', color:'#64748b', fontFamily:"'JetBrains Mono',monospace", textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'0.2rem' }}>{d.l}</p>
                <p style={{ fontSize:'0.875rem', fontWeight:500, color:'#f1f5f9' }}>{d.v}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

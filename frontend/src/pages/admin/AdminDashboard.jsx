import React, { useEffect, useState } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler } from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { FiUsers, FiUserCheck, FiBook, FiDollarSign } from 'react-icons/fi';
import api from '../../utils/api';
import { StatCard, Skeleton } from '../../components/shared/UI';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler);

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const CHART_DEFAULTS = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { labels: { color:'#64748b', font:{ size:11, family:"'DM Sans'" }, padding:10 } } },
  scales: {
    x: { ticks:{ color:'#475569', font:{size:11} }, grid:{ color:'rgba(255,255,255,0.03)' } },
    y: { ticks:{ color:'#475569', font:{size:11} }, grid:{ color:'rgba(255,255,255,0.03)' } }
  }
};

export default function AdminDashboard() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard').then(r => setData(r.data.data)).catch(()=>{}).finally(()=>setLoading(false));
  }, []);

  if (loading) return (
    <div>
      <div className="page-grid grid-4 mb-6"><div className="skeleton-line" style={{height:'6rem'}} /><div className="skeleton-line" style={{height:'6rem'}} /><div className="skeleton-line" style={{height:'6rem'}} /><div className="skeleton-line" style={{height:'6rem'}} /></div>
      <Skeleton lines={6} />
    </div>
  );

  const s = data?.stats || {};

  const feeData = {
    labels: data?.feeCollection?.map(f => MONTHS[f._id-1]) || [],
    datasets: [{ label:'Fee (₹)', data: data?.feeCollection?.map(f=>f.total)||[], borderColor:'#00e5ff', backgroundColor:'rgba(0,229,255,0.08)', fill:true, tension:0.4, pointBackgroundColor:'#00e5ff', pointRadius:4 }]
  };

  const attMap = {};
  data?.todayAttendance?.forEach(a => attMap[a._id] = a.count);
  const attData = {
    labels:['Present','Absent','Late','Excused'],
    datasets:[{ data:[attMap.present||0,attMap.absent||0,attMap.late||0,attMap.excused||0], backgroundColor:['rgba(16,185,129,0.8)','rgba(239,68,68,0.8)','rgba(245,158,11,0.8)','rgba(124,58,237,0.8)'], borderWidth:0 }]
  };

  const gradeData = {
    labels: data?.gradeDistribution?.map(g=>`Grade ${g._id}`) || [],
    datasets:[{ label:'Students', data:data?.gradeDistribution?.map(g=>g.count)||[], backgroundColor:'rgba(124,58,237,0.6)', borderColor:'#7c3aed', borderWidth:1, borderRadius:6 }]
  };

  return (
    <div>
      <div style={{ marginBottom:'2rem' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'0.25rem' }}>
          <h1 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1.5rem', fontWeight:700, color:'#f1f5f9' }}>Admin Dashboard</h1>
          <span className="badge badge-cyan">LIVE</span>
        </div>
        <p style={{ color:'#64748b', fontSize:'0.875rem' }}>School overview & analytics</p>
      </div>

      {/* KPI Cards */}
      <div className="page-grid grid-4 mb-6">
        <StatCard icon={FiUsers}      label="Total Students" value={s.totalStudents}  color="cyan"   sub="Enrolled"     />
        <StatCard icon={FiUserCheck}  label="Teachers"       value={s.totalTeachers}  color="purple" sub="Active staff"  />
        <StatCard icon={FiBook}       label="Classes"        value={s.totalClasses}   color="pink"   sub="Ongoing"       />
        <StatCard icon={FiDollarSign} label="Pending Fees"   value={s.pendingFees}    color="amber"  sub="Records"       />
      </div>

      {/* Charts Row 1 */}
      <div className="page-grid grid-3 mb-5">
        <div className="card card-glow col-span-2" style={{ padding:'1.25rem' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'1rem' }}>
            <div>
              <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.95rem', color:'#f1f5f9' }}>Fee Collection Trend</h3>
              <p style={{ fontSize:'0.75rem', color:'#64748b' }}>Last 6 months</p>
            </div>
            <span className="badge badge-cyan">Revenue</span>
          </div>
          <div style={{ height:'200px' }}>
            <Line data={feeData} options={CHART_DEFAULTS} />
          </div>
        </div>

        <div className="card card-glow" style={{ padding:'1.25rem' }}>
          <div style={{ marginBottom:'1rem' }}>
            <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.95rem', color:'#f1f5f9' }}>Today's Attendance</h3>
            <p style={{ fontSize:'0.75rem', color:'#64748b' }}>{new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'short'})}</p>
          </div>
          <div style={{ height:'200px' }}>
            <Doughnut data={attData} options={{ ...CHART_DEFAULTS, scales:undefined, cutout:'65%', plugins:{ legend:{ position:'bottom', labels:{ color:'#64748b', font:{size:11}, padding:8 } } } }} />
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="page-grid grid-3">
        <div className="card card-glow col-span-2" style={{ padding:'1.25rem' }}>
          <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.95rem', color:'#f1f5f9', marginBottom:'1rem' }}>Students by Grade</h3>
          <div style={{ height:'200px' }}>
            <Bar data={gradeData} options={CHART_DEFAULTS} />
          </div>
        </div>

        <div className="card card-glow" style={{ padding:'1.25rem' }}>
          <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.95rem', color:'#f1f5f9', marginBottom:'1rem' }}>Recent Payments</h3>
          {data?.recentPayments?.length > 0 ? (
            <div>
              {data.recentPayments.map((f,i) => (
                <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0.625rem 0', borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
                  <div>
                    <p style={{ fontSize:'0.8rem', fontWeight:500, color:'#f1f5f9' }}>{f.student?.user?.name||'Student'}</p>
                    <p style={{ fontSize:'0.68rem', color:'#64748b', fontFamily:"'JetBrains Mono',monospace" }}>{f.month}</p>
                  </div>
                  <span className="badge badge-green">₹{f.amount?.toLocaleString()}</span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize:'0.8rem', color:'#475569', textAlign:'center', padding:'2rem 0' }}>No recent payments</p>
          )}
        </div>
      </div>
    </div>
  );
}

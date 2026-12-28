import React,{useEffect,useState} from 'react';
import {Chart as ChartJS,CategoryScale,LinearScale,BarElement,PointElement,LineElement,ArcElement,Tooltip,Legend,Filler} from 'chart.js';
import {Bar,Doughnut,Line} from 'react-chartjs-2';
import api from '../../utils/api';
import {PageHeader,Skeleton} from '../../components/shared/UI';

ChartJS.register(CategoryScale,LinearScale,BarElement,PointElement,LineElement,ArcElement,Tooltip,Legend,Filler);

const OPT={responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#64748b',font:{size:11}}}},scales:{x:{ticks:{color:'#475569'},grid:{color:'rgba(255,255,255,0.03)'}},y:{ticks:{color:'#475569'},grid:{color:'rgba(255,255,255,0.03)'}}}};
const MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function AnalyticsPage(){
  const [data,setData]=useState(null); const [loading,setLoading]=useState(true);
  useEffect(()=>{ api.get('/admin/dashboard').then(r=>setData(r.data.data)).catch(()=>{}).finally(()=>setLoading(false)); },[]);
  if(loading) return <Skeleton lines={8}/>;

  const feeData={labels:data?.feeCollection?.map(f=>MONTHS[f._id-1])||[],datasets:[{label:'Fee (₹)',data:data?.feeCollection?.map(f=>f.total)||[],borderColor:'#00e5ff',backgroundColor:'rgba(0,229,255,0.08)',fill:true,tension:0.4,pointBackgroundColor:'#00e5ff',pointRadius:5}]};
  const gradeData={labels:data?.gradeDistribution?.map(g=>`Grade ${g._id}`)||[],datasets:[{label:'Students',data:data?.gradeDistribution?.map(g=>g.count)||[],backgroundColor:['rgba(0,229,255,0.7)','rgba(124,58,237,0.7)','rgba(236,72,153,0.7)','rgba(16,185,129,0.7)','rgba(245,158,11,0.7)'],borderRadius:8,borderWidth:0}]};
  const attMap={};data?.todayAttendance?.forEach(a=>attMap[a._id]=a.count);
  const attData={labels:['Present','Absent','Late','Excused'],datasets:[{data:[attMap.present||0,attMap.absent||0,attMap.late||0,attMap.excused||0],backgroundColor:['rgba(16,185,129,0.8)','rgba(239,68,68,0.8)','rgba(245,158,11,0.8)','rgba(124,58,237,0.8)'],borderWidth:0,hoverOffset:10}]};
  const s=data?.stats||{};

  return(
    <div>
      <PageHeader title="Analytics" subtitle="School-wide performance overview" badge={{text:'LIVE DATA',color:'cyan'}}/>
      <div className="page-grid grid-4 mb-6">
        {[{l:'Students',v:s.totalStudents||0,c:'#00e5ff'},{l:'Teachers',v:s.totalTeachers||0,c:'#a78bfa'},{l:'Classes',v:s.totalClasses||0,c:'#f472b6'},{l:'Pending Fees',v:s.pendingFees||0,c:'#fbbf24'}].map(k=>(
          <div key={k.l} className="card card-glow" style={{padding:'1rem',textAlign:'center'}}>
            <p style={{fontFamily:"'Space Grotesk',sans-serif",fontSize:'2rem',fontWeight:700,color:k.c}}>{k.v}</p>
            <p style={{fontSize:'0.7rem',color:'#64748b',fontFamily:"'JetBrains Mono',monospace",textTransform:'uppercase',letterSpacing:'0.08em',marginTop:'0.25rem'}}>{k.l}</p>
          </div>
        ))}
      </div>

      <div className="page-grid grid-2 mb-5">
        <div className="card card-glow" style={{padding:'1.25rem'}}>
          <h3 style={{fontFamily:"'Space Grotesk',sans-serif",fontWeight:600,fontSize:'0.95rem',color:'#f1f5f9',marginBottom:'1rem'}}>Fee Collection Trend</h3>
          <div style={{height:'220px'}}><Line data={feeData} options={OPT}/></div>
        </div>
        <div className="card card-glow" style={{padding:'1.25rem'}}>
          <h3 style={{fontFamily:"'Space Grotesk',sans-serif",fontWeight:600,fontSize:'0.95rem',color:'#f1f5f9',marginBottom:'1rem'}}>Today's Attendance</h3>
          <div style={{height:'220px',display:'flex',alignItems:'center',justifyContent:'center'}}>
            <Doughnut data={attData} options={{...OPT,scales:undefined,cutout:'60%',plugins:{legend:{position:'right',labels:{color:'#64748b',font:{size:11},padding:10}}}}}/>
          </div>
        </div>
      </div>

      <div className="card card-glow" style={{padding:'1.25rem'}}>
        <h3 style={{fontFamily:"'Space Grotesk',sans-serif",fontWeight:600,fontSize:'0.95rem',color:'#f1f5f9',marginBottom:'1rem'}}>Students per Grade</h3>
        <div style={{height:'220px'}}><Bar data={gradeData} options={OPT}/></div>
      </div>
    </div>
  );
}

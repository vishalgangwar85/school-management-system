import React,{useEffect,useState} from 'react';
import api from '../../utils/api';
import {PageHeader,Skeleton,EmptyState,StatusBadge} from '../../components/shared/UI';
import toast from 'react-hot-toast';

export default function AttendancePage(){
  const [classes,setClasses]=useState([]); const [classId,setClassId]=useState('');
  const [date,setDate]=useState(new Date().toISOString().split('T')[0]);
  const [records,setRecords]=useState([]); const [loading,setLoading]=useState(false);
  const [summary,setSummary]=useState({present:0,absent:0,late:0,total:0});

  useEffect(()=>{ api.get('/admin/classes').then(r=>{setClasses(r.data.data);if(r.data.data.length>0)setClassId(r.data.data[0]._id);}).catch(()=>{}); },[]);

  useEffect(()=>{ if(!classId||!date)return; setLoading(true);
    api.get('/teacher/attendance',{params:{classId,date}})
      .then(r=>{setRecords(r.data.data);const rc=r.data.data;setSummary({present:rc.filter(r=>r.status==='present').length,absent:rc.filter(r=>r.status==='absent').length,late:rc.filter(r=>r.status==='late').length,total:rc.length});})
      .catch(()=>toast.error('Failed to load')).finally(()=>setLoading(false));
  },[classId,date]);

  return(
    <div>
      <PageHeader title="Attendance Overview" subtitle="View daily attendance records" badge={{text:'DAILY',color:'green'}}/>
      <div className="filter-row">
        <select value={classId} onChange={e=>setClassId(e.target.value)} className="input" style={{width:'180px'}}><option value="">Select class</option>{classes.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select>
        <input type="date" value={date} onChange={e=>setDate(e.target.value)} className="input" style={{width:'160px'}}/>
      </div>
      {records.length>0&&(
        <div className="page-grid grid-4 mb-5">
          {[{l:'Present',v:summary.present,c:'green'},{l:'Absent',v:summary.absent,c:'red'},{l:'Late',v:summary.late,c:'amber'},{l:'Total',v:summary.total,c:'cyan'}].map(s=>(
            <div key={s.l} className={`stat-card stat-card-${s.c}`} style={{padding:'0.875rem',textAlign:'center'}}>
              <p style={{fontSize:'0.68rem',color:'#64748b',fontFamily:"'JetBrains Mono',monospace",textTransform:'uppercase',marginBottom:'0.25rem'}}>{s.l}</p>
              <p style={{fontFamily:"'Space Grotesk',sans-serif",fontSize:'1.5rem',fontWeight:700,color:'#f1f5f9'}}>{s.v}</p>
            </div>
          ))}
        </div>
      )}
      <div className="card card-glow">
        {loading?<Skeleton/>:records.length===0?<EmptyState icon="📅" title="No attendance records" subtitle="Select a class and date"/>:(
          <div className="table-wrap"><table className="table"><thead><tr><th>Student</th><th>Date</th><th>Status</th><th>Remarks</th></tr></thead>
            <tbody>{records.map(r=>(<tr key={r._id}><td style={{fontWeight:500,color:'#f1f5f9'}}>{r.student?.user?.name||'—'}</td><td style={{fontSize:'0.8rem',color:'#94a3b8',fontFamily:"'JetBrains Mono',monospace"}}>{new Date(r.date).toLocaleDateString('en-IN')}</td><td><StatusBadge status={r.status}/></td><td style={{fontSize:'0.8rem',color:'#64748b'}}>{r.remarks||'—'}</td></tr>))}</tbody>
          </table></div>
        )}
      </div>
    </div>
  );
}

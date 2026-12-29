import React,{useEffect,useState} from 'react';
import api from '../../utils/api';
import {PageHeader,Skeleton,EmptyState,StatusBadge} from '../../components/shared/UI';
import toast from 'react-hot-toast';

export default function AttendancePage(){
  const [tab,setTab]=useState('daily'); // daily | monthly | staff
  const [classes,setClasses]=useState([]); const [classId,setClassId]=useState('');
  const [date,setDate]=useState(new Date().toISOString().split('T')[0]);
  const [records,setRecords]=useState([]); const [loading,setLoading]=useState(false);
  const [summary,setSummary]=useState({present:0,absent:0,late:0,total:0});

  const now = new Date();
  const [month, setMonth] = useState(now.getUTCMonth() + 1);
  const [year, setYear] = useState(now.getUTCFullYear());
  const [monthlyReport, setMonthlyReport] = useState([]);

  const [staffDate, setStaffDate] = useState(now.toISOString().split('T')[0]);
  const [staffRows, setStaffRows] = useState([]);
  const [staffStatuses, setStaffStatuses] = useState({});

  useEffect(()=>{ api.get('/admin/classes').then(r=>{setClasses(r.data.data);if(r.data.data.length>0)setClassId(r.data.data[0]._id);}).catch(()=>{}); },[]);

  useEffect(()=>{ if(!classId||!date||tab!=='daily')return; setLoading(true);
    api.get('/teacher/attendance',{params:{classId,date}})
      .then(r=>{setRecords(r.data.data);const rc=r.data.data;setSummary({present:rc.filter(x=>x.status==='present').length,absent:rc.filter(x=>x.status==='absent').length,late:rc.filter(x=>x.status==='late').length,total:rc.length});})
      .catch(()=>toast.error('Failed to load')).finally(()=>setLoading(false));
  },[classId,date,tab]);

  useEffect(()=>{ if(tab!=='monthly')return; setLoading(true);
    api.get('/erp/attendance/monthly',{params:{classId,month,year}})
      .then(r=>setMonthlyReport(r.data?.data||[]))
      .catch(()=>toast.error('Failed to load monthly report'))
      .finally(()=>setLoading(false));
  },[classId,month,year,tab]);

  useEffect(()=>{ if(tab!=='staff')return; setLoading(true);
    Promise.all([
      api.get('/admin/teachers',{params:{limit:200}}),
      api.get('/erp/staff'),
      api.get('/erp/teacher-attendance',{params:{date:staffDate}}),
    ]).then(([tRes,sRes,aRes])=>{
      const list=[
        ...(tRes.data?.data||[]).map(t=>({userId:t.user?._id,teacherId:t._id,name:t.user?.name,code:t.employeeId,role:'teacher'})),
        ...(sRes.data?.data||[]).map(s=>({userId:s.user?._id,staffId:s._id,name:s.user?.name,code:s.employeeId,role:'staff'})),
      ].filter(x=>x.userId);
      setStaffRows(list);
      const map={};
      (aRes.data?.data||[]).forEach(r=>{ map[String(r.user?._id||r.user)] = r.status; });
      setStaffStatuses(map);
    }).catch(()=>toast.error('Failed to load staff roster')).finally(()=>setLoading(false));
  },[tab,staffDate]);

  const handleSaveStaffAttendance = async () => {
    if(staffRows.length===0)return;
    try{
      await api.post('/erp/teacher-attendance',{
        date: staffDate,
        records: staffRows.map(r=>({ userId:r.userId, teacherId:r.teacherId, staffId:r.staffId, role:r.role, status:staffStatuses[r.userId]||'present' })),
      });
      toast.success('Teacher & staff attendance saved');
    }catch(err){toast.error(err.response?.data?.message||'Failed to save');}
  };

  return(
    <div>
      <PageHeader title="Attendance Management" subtitle="Daily class records, monthly percentage reports & teacher/staff attendance" badge={{text:'ATTENDANCE',color:'green'}}/>

      <div className="tabs">
        <button type="button" className={`tab-btn ${tab==='daily'?'active':''}`} onClick={()=>setTab('daily')}>Daily Class Attendance</button>
        <button type="button" className={`tab-btn ${tab==='monthly'?'active':''}`} onClick={()=>setTab('monthly')}>Monthly Student Report</button>
        <button type="button" className={`tab-btn ${tab==='staff'?'active':''}`} onClick={()=>setTab('staff')}>Teacher & Staff Attendance</button>
      </div>

      {tab==='daily' && (
        <>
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
        </>
      )}

      {tab==='monthly' && (
        <div className="card card-glow" style={{padding:'1.25rem'}}>
          <div className="filter-row">
            <select value={classId} onChange={e=>setClassId(e.target.value)} className="input" style={{width:'180px'}}><option value="">All Classes</option>{classes.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select>
            <input type="number" min={1} max={12} value={month} onChange={e=>setMonth(Number(e.target.value))} className="input" style={{width:'100px'}}/>
            <input type="number" min={2020} max={2035} value={year} onChange={e=>setYear(Number(e.target.value))} className="input" style={{width:'110px'}}/>
          </div>
          {loading?<Skeleton/>:monthlyReport.length===0?<EmptyState icon="📊" title="No monthly attendance data"/>:(
            <div className="table-wrap"><table className="table"><thead><tr><th>Student</th><th>Roll No</th><th>Present</th><th>Absent</th><th>Late</th><th>Attendance %</th></tr></thead>
              <tbody>{monthlyReport.map(r=>(
                <tr key={r.studentId}>
                  <td className="font-medium text-white">{r.name}</td>
                  <td className="font-mono text-xs text-cyan">{r.rollNumber}</td>
                  <td className="text-green">{r.present}</td>
                  <td className="text-red">{r.absent}</td>
                  <td className="text-amber">{r.late}</td>
                  <td><span className={`badge ${r.percentage>=75?'badge-green':'badge-amber'}`}>{r.percentage}%</span></td>
                </tr>
              ))}</tbody></table></div>
          )}
        </div>
      )}

      {tab==='staff' && (
        <div className="card card-glow" style={{padding:'1.25rem'}}>
          <div className="filter-row" style={{justifyContent:'space-between'}}>
            <input type="date" value={staffDate} onChange={e=>setStaffDate(e.target.value)} className="input" style={{width:'180px'}}/>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleSaveStaffAttendance} disabled={staffRows.length===0}>Save Teacher & Staff Attendance</button>
          </div>
          {loading?<Skeleton/>:staffRows.length===0?<EmptyState icon="👩‍🏫" title="No teacher or staff accounts yet"/>:(
            <div className="table-wrap"><table className="table"><thead><tr><th>Name</th><th>Emp ID</th><th>Role</th><th>Status</th></tr></thead>
              <tbody>{staffRows.map(r=>(
                <tr key={r.userId}>
                  <td className="font-medium text-white">{r.name}</td>
                  <td className="font-mono text-xs text-cyan">{r.code}</td>
                  <td><span className="badge badge-purple uppercase">{r.role}</span></td>
                  <td>
                    <select className="input" style={{width:'150px'}} value={staffStatuses[r.userId]||'present'} onChange={e=>setStaffStatuses(p=>({...p,[r.userId]:e.target.value}))}>
                      {['present','absent','late','half_day','on_leave'].map(st=><option key={st} value={st}>{st}</option>)}
                    </select>
                  </td>
                </tr>
              ))}</tbody></table></div>
          )}
        </div>
      )}
    </div>
  );
}

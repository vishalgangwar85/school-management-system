import React, { useEffect, useState } from 'react';
import { FiSave } from 'react-icons/fi';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { PageHeader, Skeleton, EmptyState } from '../../components/shared/UI';

const STATUS_OPT    = ['present', 'absent', 'late', 'excused'];
const STATUS_BADGE  = { present: 'badge-green', absent: 'badge-red', late: 'badge-amber', excused: 'badge-purple' };

export default function TeacherAttendance() {
  const [classes,  setClasses]  = useState([]);
  const [classId,  setClassId]  = useState('');
  const [date,     setDate]     = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [records,  setRecords]  = useState({});
  const [loading,  setLoading]  = useState(false);
  const [saving,   setSaving]   = useState(false);

  // Load assigned classes
  useEffect(() => {
    api.get('/teacher/dashboard').then(r => {
      const cls = r.data.data?.teacher?.assignedClasses || [];
      setClasses(cls);
      if (cls.length > 0) setClassId(cls[0]._id);
    }).catch(() => {});
  }, []);

  // Load students and existing attendance records cleanly without race conditions
  useEffect(() => {
    if (!classId || !date) return;
    let cancelled = false;
    setLoading(true);
    Promise.all([
      api.get('/teacher/students'),
      api.get('/teacher/attendance', { params: { classId, date } }),
    ])
      .then(([studRes, attRes]) => {
        if (cancelled) return;
        const list = studRes.data.data.filter(s => s.class?._id === classId || s.class === classId);
        setStudents(list);
        const merged = {};
        list.forEach(s => { merged[s._id] = { status: 'present', remarks: '' }; });
        attRes.data.data.forEach(rec => {
          if (rec.student?._id) {
            merged[rec.student._id] = { status: rec.status, remarks: rec.remarks || '' };
          }
        });
        setRecords(merged);
      })
      .catch(() => {
        if (!cancelled) toast.error('Failed to load attendance data');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [classId, date]);

  const setField = (id, field, val) =>
    setRecords(p => ({ ...p, [id]: { ...p[id], [field]: val } }));

  const markAll = status => {
    const u = {};
    students.forEach(s => { u[s._id] = { status, remarks: '' }; });
    setRecords(u);
    toast.success(`All marked as ${status}`);
  };

  const handleSave = async () => {
    if (!classId) { toast.error('Select a class'); return; }
    const arr = students.map(s => ({
      studentId: s._id,
      status:    records[s._id]?.status  || 'present',
      remarks:   records[s._id]?.remarks || ''
    }));
    setSaving(true);
    try {
      await api.post('/teacher/attendance', { classId, date, records: arr });
      toast.success('Attendance saved ✅');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const presentCount = Object.values(records).filter(r => r.status === 'present').length;
  const absentCount  = Object.values(records).filter(r => r.status === 'absent').length;
  const initials = n => n?.split(' ').map(c => c[0]).join('').slice(0, 2).toUpperCase() || '??';

  return (
    <div>
      <PageHeader
        title="Mark Attendance"
        subtitle="Record daily attendance for your class"
        badge={{ text: 'DAILY', color: 'green' }}
        actions={
          <button className="btn btn-primary" onClick={handleSave} disabled={saving || students.length === 0}>
            {saving ? <div className="spinner spinner-sm" /> : <FiSave size={14} />}
            Save Attendance
          </button>
        }
      />

      {/* Controls */}
      <div className="filter-row" style={{ marginBottom: '1rem' }}>
        <select value={classId} onChange={e => setClassId(e.target.value)} className="input" style={{ width: '200px' }}>
          <option value="">Select class</option>
          {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <input type="date" value={date} onChange={e => setDate(e.target.value)} className="input" style={{ width: '160px' }} />
        {students.length > 0 && (
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.375rem' }}>
            <button onClick={() => markAll('present')} className="badge badge-green" style={{ cursor: 'pointer', border: '1px solid rgba(16,185,129,0.3)' }}>All Present</button>
            <button onClick={() => markAll('absent')}  className="badge badge-red"   style={{ cursor: 'pointer', border: '1px solid rgba(239,68,68,0.3)'  }}>All Absent</button>
          </div>
        )}
      </div>

      {/* Summary */}
      {students.length > 0 && (
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.875rem', fontSize: '0.8rem', fontFamily: "'JetBrains Mono',monospace" }}>
          <span style={{ color: '#34d399' }}>✓ {presentCount} Present</span>
          <span style={{ color: '#f87171' }}>✗ {absentCount} Absent</span>
          <span style={{ color: '#64748b' }}>{students.length} Total</span>
        </div>
      )}

      <div className="card card-glow">
        {loading ? <Skeleton lines={5} /> : students.length === 0 ? (
          <EmptyState icon="📋" title="No students" subtitle="Select a class to start marking attendance" />
        ) : (
          <div>
            {students.map((s, idx) => {
              const rec = records[s._id] || { status: 'present', remarks: '' };
              return (
                <div key={s._id} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1.25rem', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  {/* Index + name */}
                  <span style={{ fontSize: '0.75rem', color: '#475569', fontFamily: "'JetBrains Mono',monospace", width: '22px', textAlign: 'right', flexShrink: 0 }}>{idx + 1}</span>
                  <div className="avatar avatar-sm avatar-purple" style={{ fontSize: '0.65rem', flexShrink: 0 }}>{initials(s.user?.name)}</div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <p style={{ fontSize: '0.875rem', fontWeight: 500, color: '#f1f5f9' }}>{s.user?.name}</p>
                    <p style={{ fontSize: '0.7rem', color: '#64748b', fontFamily: "'JetBrains Mono',monospace" }}>{s.rollNumber}</p>
                  </div>
                  {/* Status toggle buttons */}
                  <div style={{ display: 'flex', gap: '0.25rem', flexShrink: 0 }}>
                    {STATUS_OPT.map(st => (
                      <button key={st} onClick={() => setField(s._id, 'status', st)}
                        className={rec.status === st ? `badge ${STATUS_BADGE[st]}` : ''}
                        style={{
                          padding: '0.25rem 0.625rem', borderRadius: '0.375rem', fontSize: '0.72rem', fontWeight: 600,
                          border: rec.status === st ? undefined : '1px solid rgba(255,255,255,0.06)',
                          background: rec.status === st ? undefined : 'transparent',
                          color: rec.status === st ? undefined : '#64748b',
                          cursor: 'pointer', textTransform: 'capitalize', transition: 'all 0.15s',
                          fontFamily: 'inherit'
                        }}
                      >{st}</button>
                    ))}
                  </div>
                  {/* Remarks */}
                  <input
                    type="text" placeholder="Remarks (optional)"
                    value={rec.remarks}
                    onChange={e => setField(s._id, 'remarks', e.target.value)}
                    className="input"
                    style={{ width: '160px', fontSize: '0.8rem', padding: '0.35rem 0.75rem', flexShrink: 0 }}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

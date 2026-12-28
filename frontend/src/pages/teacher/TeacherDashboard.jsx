import React, { useEffect, useState } from 'react';
import { FiUsers, FiBook, FiCalendar } from 'react-icons/fi';
import api from '../../utils/api';
import { StatCard, Skeleton, GradeBadge } from '../../components/shared/UI';
import { useAuth } from '../../context/AuthContext';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/teacher/dashboard')
      .then(r => setData(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton lines={6} />;

  const { teacher, stats, recentMarks } = data || {};

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
          <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '1.5rem', fontWeight: 700, color: '#f1f5f9' }}>
            Welcome, {user?.name?.split(' ')[0]} 👋
          </h1>
          <span className="badge badge-purple">TEACHER</span>
        </div>
        <p style={{ color: '#64748b', fontSize: '0.875rem' }}>
          {teacher?.department} Department
          {teacher?.qualification ? ` · ${teacher.qualification}` : ''}
        </p>
      </div>

      {/* KPIs */}
      <div className="page-grid grid-3 mb-6">
        <StatCard icon={FiBook}     label="My Classes"   value={stats?.classCount}      color="purple" />
        <StatCard icon={FiUsers}    label="My Students"  value={stats?.studentCount}    color="cyan"   />
        <StatCard icon={FiCalendar} label="Marked Today" value={stats?.todayAttendance} color="green"  sub="records" />
      </div>

      {/* Assigned classes */}
      {teacher?.assignedClasses?.length > 0 && (
        <div className="card card-glow mb-5" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: '0.95rem', color: '#f1f5f9', marginBottom: '1rem' }}>
            My Assigned Classes
          </h3>
          <div className="page-grid grid-3">
            {teacher.assignedClasses.map(c => (
              <div key={c._id} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '0.5rem', padding: '0.875rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                <p style={{ fontSize: '0.9rem', fontWeight: 600, color: '#f1f5f9', marginBottom: '0.2rem' }}>{c.name}</p>
                <p style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.5rem' }}>{c.subject || 'General'}</p>
                <span className="badge badge-purple">Grade {c.grade}-{c.section}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent marks */}
      <div className="card card-glow" style={{ padding: '1.25rem' }}>
        <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: '0.95rem', color: '#f1f5f9', marginBottom: '1rem' }}>
          Recently Uploaded Marks
        </h3>
        {recentMarks?.length > 0 ? (
          <div>
            {recentMarks.map(m => (
              <div key={m._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.625rem 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <div>
                  <p style={{ fontSize: '0.875rem', color: '#f1f5f9' }}>{m.student?.user?.name || 'Student'}</p>
                  <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{m.subject} · {m.examType}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                  <span style={{ fontSize: '0.875rem', fontFamily: "'JetBrains Mono',monospace", color: '#cbd5e1' }}>{m.obtainedMarks}/{m.maxMarks}</span>
                  <GradeBadge grade={m.grade} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ fontSize: '0.8rem', color: '#475569', textAlign: 'center', padding: '2rem 0' }}>No marks uploaded yet</p>
        )}
      </div>
    </div>
  );
}

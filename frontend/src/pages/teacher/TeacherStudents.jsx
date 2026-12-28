import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { PageHeader, SearchBar, Skeleton, EmptyState } from '../../components/shared/UI';

export default function TeacherStudents() {
  const [students, setStudents] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');

  useEffect(() => {
    api.get('/teacher/students')
      .then(r => { setStudents(r.data.data); setFiltered(r.data.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(students.filter(s =>
      s.user?.name?.toLowerCase().includes(q) ||
      s.rollNumber?.toLowerCase().includes(q)
    ));
  }, [search, students]);

  const initials = n => n?.split(' ').map(c => c[0]).join('').slice(0, 2).toUpperCase() || '??';
  const avatarColors = ['avatar-cyan','avatar-purple','avatar-pink','avatar-green','avatar-amber'];
  const ac = n => avatarColors[(n?.charCodeAt(0) || 0) % avatarColors.length];

  return (
    <div>
      <PageHeader
        title="My Students"
        subtitle={`${filtered.length} students in your classes`}
        badge={{ text: 'ROSTER', color: 'purple' }}
      />

      <div style={{ marginBottom: '1.25rem' }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search student name or roll..." />
      </div>

      {loading ? <Skeleton lines={4} /> : filtered.length === 0 ? (
        <EmptyState icon="👩‍🎓" title="No students found" subtitle="Students from your assigned classes will appear here." />
      ) : (
        <div className="page-grid grid-auto">
          {filtered.map(s => (
            <div key={s._id} className="card card-hover" style={{ padding: '1rem', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div className={`avatar avatar-md ${ac(s.user?.name)}`} style={{ fontSize: '0.75rem' }}>
                  {initials(s.user?.name)}
                </div>
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontSize: '0.875rem', fontWeight: 600, color: '#f1f5f9', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.user?.name}</p>
                  <p style={{ fontSize: '0.75rem', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.user?.email}</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '0.75rem', color: '#a78bfa' }}>{s.rollNumber}</span>
                <span className="badge badge-purple">Grade {s.grade}-{s.section}</span>
              </div>
              {s.class && (
                <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                  📚 {s.class?.name}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

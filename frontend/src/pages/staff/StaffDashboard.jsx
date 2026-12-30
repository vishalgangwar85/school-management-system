import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBell, FiCalendar, FiCheckCircle, FiLayers, FiUser } from 'react-icons/fi';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { PageHeader, Skeleton, StatCard, StatusBadge } from '../../components/shared/UI';

export default function StaffDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ staff: null, stats: {} });
  const [recentNotices, setRecentNotices] = useState([]);
  const [upcomingCalendar, setUpcomingCalendar] = useState([]);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get('/staff/dashboard'),
      api.get('/staff/notices').catch(() => ({ data: { data: [] } })),
      api.get('/staff/calendar').catch(() => ({ data: { data: [] } })),
    ])
      .then(([dRes, nRes, cRes]) => {
        setData(dRes.data?.data || { staff: null, stats: {} });
        setRecentNotices(nRes.data?.data || []);
        setUpcomingCalendar((cRes.data?.data || []).slice(0, 6));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton lines={5} />;

  const { staff, stats } = data;
  const assignedModules = staff?.assignedModules || [];

  return (
    <div>
      <PageHeader
        title={`Welcome, ${user?.name || 'Staff Member'}`}
        subtitle={`${staff?.designation || 'Faculty / Administrative Staff'}${staff?.department ? ` · ${staff.department}` : ''}`}
        badge={{ text: 'STAFF PORTAL', color: 'green' }}
      />

      <div className="page-grid grid-4 mb-5">
        <StatCard icon={FiUser} label="Employee ID" value={staff?.employeeId || '—'} color="cyan" />
        <StatCard icon={FiLayers} label="Assigned Modules" value={assignedModules.length} color="purple" />
        <StatCard icon={FiCheckCircle} label="Attendance Records" value={stats.myAttendanceCount || 0} color="green" />
        <StatCard icon={FiCalendar} label="Pending Leaves" value={stats.pendingLeaves || 0} color="amber" />
      </div>

      <div className="page-grid grid-2 mb-5">
        <div className="card card-glow" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
            <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: '#f1f5f9' }}>Authorized Modules</h3>
            <Link to="/portal/staff/modules" className="btn btn-primary btn-sm">Open Workspace</Link>
          </div>
          {assignedModules.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: '#64748b' }}>No additional ERP modules assigned by Admin yet. You still have full access to Notices, Academic Calendar, Personal Attendance, and Leave Requests.</p>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {assignedModules.map((mod) => (
                <span key={mod} className="badge badge-cyan capitalize">{mod}</span>
              ))}
            </div>
          )}
        </div>

        <div className="card card-glow" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
            <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: '#f1f5f9' }}>
              <FiBell style={{ display: 'inline', marginRight: '0.4rem', color: '#38bdf8' }} />
              Recent School Notices
            </h3>
            <Link to="/portal/staff/notices" style={{ fontSize: '0.78rem', color: '#00e5ff' }}>View all</Link>
          </div>
          {recentNotices.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: '#64748b' }}>No active notices published.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {recentNotices.slice(0, 4).map((n) => (
                <div key={n._id} style={{ paddingBottom: '0.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <strong style={{ fontSize: '0.85rem', color: '#f1f5f9' }}>{n.title}</strong>
                    <span className="badge badge-purple">{n.category}</span>
                  </div>
                  <p style={{ fontSize: '0.74rem', color: '#64748b' }}>{new Date(n.publishDate).toLocaleDateString('en-IN')}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card card-glow" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
          <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: '#f1f5f9' }}>Upcoming Academic Calendar</h3>
          <Link to="/portal/staff/calendar" className="btn btn-ghost btn-sm">Full Calendar &amp; Leaves</Link>
        </div>
        {upcomingCalendar.length === 0 ? (
          <p style={{ fontSize: '0.85rem', color: '#64748b' }}>No upcoming events scheduled.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Date</th><th>Title</th><th>Category</th><th>Audience</th></tr></thead>
              <tbody>
                {upcomingCalendar.map((c) => (
                  <tr key={c._id}>
                    <td>{new Date(c.date).toLocaleDateString('en-IN')}</td>
                    <td style={{ fontWeight: 500, color: '#f1f5f9' }}>{c.title}</td>
                    <td><StatusBadge status={c.type} /></td>
                    <td className="capitalize">{c.audience || 'all'}</td>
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

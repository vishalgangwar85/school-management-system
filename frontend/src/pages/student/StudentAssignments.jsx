import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiBookOpen, FiExternalLink } from 'react-icons/fi';
import api from '../../utils/api';
import { formatDisplayDate } from '../../components/admin/WebsiteCmsHelpers';

export default function StudentAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await api.get('/student/assignments');
        if (active) setAssignments(data?.data || []);
      } catch (err) {
        if (active) toast.error(err.response?.data?.message || 'Failed to load assignments');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title-row">
            <FiBookOpen className="text-cyan" size={20} />
            <h1 className="page-title">My Assignments</h1>
          </div>
          <p className="page-sub">Coursework and homework assigned to your class.</p>
        </div>
      </div>

      {loading ? (
        <div className="card" style={{ padding: '1.5rem' }}><div className="skeleton-line" /></div>
      ) : assignments.length === 0 ? (
        <div className="card empty">
          <div className="empty-title">No active assignments</div>
          <div className="empty-sub">Assignments published by your teachers will appear here.</div>
        </div>
      ) : (
        <div className="grid-2" style={{ gap: '1rem' }}>
          {assignments.map((item) => (
            <div key={item._id} className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                <span className="badge badge-cyan">{item.subject}</span>
                <span className="badge badge-amber">Due {formatDisplayDate(item.dueDate)}</span>
              </div>
              <h3 className="font-display font-semibold text-lg text-white">{item.title}</h3>
              <p className="text-sm text-slate-300" style={{ margin: '0.5rem 0 0.85rem' }}>
                {item.description || 'Follow classroom instructions.'}
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }} className="text-xs text-slate-400">
                <span>Faculty: {item.teacher?.user?.name || 'Teacher'}</span>
                <span>Max Marks: {item.maxMarks}</span>
              </div>
              {item.attachmentUrl && (
                <a
                  href={item.attachmentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-ghost btn-sm"
                  style={{ marginTop: '0.75rem' }}
                >
                  <FiExternalLink /> Download / Open Resource
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

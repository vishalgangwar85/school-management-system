import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiBell, FiExternalLink } from 'react-icons/fi';
import api from '../../utils/api';
import { formatDisplayDate } from '../../components/admin/WebsiteCmsHelpers';

export default function StudentNotices() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await api.get('/student/notices');
        if (active) setNotices(data?.data || []);
      } catch (err) {
        if (active) toast.error(err.response?.data?.message || 'Failed to load notices');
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
            <FiBell className="text-cyan" size={20} />
            <h1 className="page-title">Student Notices & Circulars</h1>
          </div>
          <p className="page-sub">Important announcements for students and parents.</p>
        </div>
      </div>

      {loading ? (
        <div className="card" style={{ padding: '1.5rem' }}><div className="skeleton-line" /></div>
      ) : notices.length === 0 ? (
        <div className="card empty">
          <div className="empty-title">No notices available</div>
          <div className="empty-sub">School notices for students will appear here.</div>
        </div>
      ) : (
        <div className="grid-1" style={{ gap: '1rem' }}>
          {notices.map((notice) => (
            <div key={notice._id} className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="badge badge-cyan">{notice.category}</span>
                  {notice.isPinned && <span className="badge badge-amber">Pinned</span>}
                </div>
                <span className="text-xs text-slate-400">{formatDisplayDate(notice.publishDate)}</span>
              </div>
              <h3 className="font-display font-semibold text-lg text-white">{notice.title}</h3>
              <p className="text-sm text-slate-300" style={{ marginTop: '0.45rem', whiteSpace: 'pre-line' }}>
                {notice.content}
              </p>
              {notice.attachmentUrl && (
                <a
                  href={notice.attachmentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-ghost btn-sm"
                  style={{ marginTop: '0.85rem' }}
                >
                  <FiExternalLink /> {notice.attachmentName || 'Open Circular'}
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBell, FiDownload, FiSearch } from 'react-icons/fi';
import SiteLayout from '../../components/website/SiteLayout';
import api from '../../utils/api';
import usePageMeta from '../../utils/usePageMeta';

const CATEGORIES = ['School Notice', 'Examination', 'Holiday', 'Event', 'Admission', 'Circular'];

export default function NoticesPage() {
  const [notices, setNotices] = useState([]);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  usePageMeta('Notice Board', 'Latest school notices, examination schedules, holiday lists, admission updates, and circulars.');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.get('/public/notices', { params: { category, search } })
      .then((res) => { if (!cancelled) setNotices(res.data?.data || []); })
      .catch(() => { if (!cancelled) setNotices([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [category, search]);

  return (
    <SiteLayout>
      <section className="site-page-banner">
        <div className="site-container">
          <div className="site-breadcrumb"><Link to="/">Home</Link> / <span>Notice Board</span></div>
          <h1>Notice Board & Circulars</h1>
          <p>Official school notices, examination schedules, holiday declarations, and downloadable circulars.</p>
        </div>
      </section>

      <section className="site-section">
        <div className="site-container">
          <div className="site-filters" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <button type="button" onClick={() => setCategory('')} className={`site-chip${category === '' ? ' active' : ''}`}>All Notices</button>
              {CATEGORIES.map((c) => (
                <button key={c} type="button" onClick={() => setCategory(c)} className={`site-chip${category === c ? ' active' : ''}`}>{c}</button>
              ))}
            </div>
            <div style={{ position: 'relative', minWidth: '240px' }}>
              <FiSearch size={15} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--slate-500)' }} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search notices..." className="site-input" style={{ paddingLeft: '2.3rem' }} />
            </div>
          </div>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[1, 2, 3].map((i) => <div key={i} className="site-card" style={{ height: '120px', background: 'var(--slate-100)' }} />)}
            </div>
          ) : notices.length === 0 ? (
            <div className="site-card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
              <FiBell size={32} style={{ color: 'var(--slate-400)', marginBottom: '0.75rem' }} />
              <h3 style={{ color: 'var(--navy-900)', marginBottom: '0.35rem' }}>No Notices Published</h3>
              <p style={{ color: 'var(--slate-500)' }}>Administrators can publish school notices, circulars, and PDF attachments via Website Management.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {notices.map((n) => (
                <div key={n._id} className="site-card" style={{ borderLeft: n.isPinned ? '4px solid var(--gold-500)' : '4px solid var(--blue-600)' }}>
                  <div className="site-card-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <span className="site-badge">{n.category}</span>
                        {n.isPinned && <span className="site-badge site-badge-gold">Pinned</span>}
                      </div>
                      <span style={{ fontSize: '0.82rem', color: 'var(--slate-500)' }}>
                        Published: {new Date(n.publishDate || n.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '1.15rem', color: 'var(--navy-900)', marginBottom: '0.45rem' }}>{n.title}</h3>
                    <p style={{ color: 'var(--slate-700)', whiteSpace: 'pre-line', lineHeight: 1.7 }}>{n.content}</p>
                    {n.attachmentUrl && (
                      <div style={{ marginTop: '0.9rem' }}>
                        <a href={n.attachmentUrl} target="_blank" rel="noreferrer" className="site-btn site-btn-outline" style={{ padding: '0.45rem 0.95rem', fontSize: '0.84rem' }}>
                          <FiDownload size={14} /> {n.attachmentName || 'Download Circular PDF'}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}

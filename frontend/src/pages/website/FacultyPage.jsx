import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch, FiUsers } from 'react-icons/fi';
import SiteLayout from '../../components/website/SiteLayout';
import api from '../../utils/api';
import usePageMeta from '../../utils/usePageMeta';

const CATEGORIES = [
  { key: '', label: 'All Staff' },
  { key: 'leadership', label: 'Leadership' },
  { key: 'teaching', label: 'Teaching Faculty' },
  { key: 'administrative', label: 'Administrative Staff' },
];

export default function FacultyPage() {
  const [faculty, setFaculty] = useState([]);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  usePageMeta('Faculty & Staff', 'Meet our Principal, leadership, department teachers, and administrative team.');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.get('/public/faculty', { params: { category, search } })
      .then((res) => {
        if (!cancelled) setFaculty(res.data?.data || []);
      })
      .catch(() => {
        if (!cancelled) setFaculty([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [category, search]);

  const initials = (name) =>
    (name || 'F').split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <SiteLayout>
      <section className="site-page-banner">
        <div className="site-container">
          <div className="site-breadcrumb"><Link to="/">Home</Link> / <span>Faculty & Staff</span></div>
          <h1>Leadership, Faculty & Staff</h1>
          <p>Dedicated educators, academic heads, and school support staff committed to student growth.</p>
        </div>
      </section>

      <section className="site-section">
        <div className="site-container">
          <div className="site-filters" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {CATEGORIES.map((c) => (
                <button
                  key={c.key || 'all'}
                  type="button"
                  onClick={() => setCategory(c.key)}
                  className={`site-chip${category === c.key ? ' active' : ''}`}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <div style={{ position: 'relative', minWidth: '240px' }}>
              <FiSearch size={15} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--slate-500)' }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or department..."
                className="site-input"
                style={{ paddingLeft: '2.3rem' }}
              />
            </div>
          </div>

          {loading ? (
            <div className="site-grid-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="site-card" style={{ height: '240px', background: 'var(--slate-100)' }} />
              ))}
            </div>
          ) : faculty.length === 0 ? (
            <div className="site-card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
              <FiUsers size={34} style={{ color: 'var(--slate-400)', marginBottom: '0.75rem' }} />
              <h3 style={{ color: 'var(--navy-900)', marginBottom: '0.35rem' }}>Faculty Profiles Directory</h3>
              <p style={{ color: 'var(--slate-500)', maxWidth: '520px', margin: '0 auto' }}>
                No faculty profiles match the current filter yet. Administrators can publish leadership, teaching, and administrative profiles from Website Management.
              </p>
            </div>
          ) : (
            <div className="site-grid-3">
              {faculty.map((member) => (
                <div key={member._id} className="site-card">
                  <div className="site-card-body">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                      {member.photoUrl ? (
                        <img
                          src={member.photoUrl}
                          alt={member.name}
                          loading="lazy"
                          style={{ width: '68px', height: '68px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--blue-100)', flexShrink: 0 }}
                        />
                      ) : (
                        <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--navy-900), var(--blue-600))', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.15rem', flexShrink: 0 }}>
                          {initials(member.name)}
                        </div>
                      )}
                      <div>
                        <span className="site-badge" style={{ textTransform: 'capitalize', marginBottom: '0.25rem' }}>{member.category}</span>
                        <h3 style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--navy-900)' }}>{member.name}</h3>
                        <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--blue-600)' }}>{member.designation}</div>
                      </div>
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--slate-600)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <div><strong>Department:</strong> {member.department}</div>
                      {member.qualification && <div><strong>Qualification:</strong> {member.qualification}</div>}
                      {member.experience && <div><strong>Experience:</strong> {member.experience}</div>}
                    </div>
                    {member.bio && (
                      <p style={{ fontSize: '0.85rem', color: 'var(--slate-600)', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--slate-100)' }}>
                        {member.bio}
                      </p>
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

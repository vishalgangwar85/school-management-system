import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiDownload, FiCalendar, FiAward, FiBriefcase, FiMapPin, FiPhone, FiMail, FiSend } from 'react-icons/fi';
import toast from 'react-hot-toast';
import SiteLayout from '../../components/website/SiteLayout';
import { useWebsite } from '../../context/WebsiteContext';
import api from '../../utils/api';
import usePageMeta from '../../utils/usePageMeta';

export function AlumniPage() {
  const { settings } = useWebsite();
  usePageMeta('Alumni & Achievements', 'Celebrating school awards, institutional milestones, and alumni stories.');
  const alumni = settings?.alumni || [];
  const achievements = settings?.achievements || [];

  return (
    <SiteLayout>
      <section className="site-page-banner">
        <div className="site-container">
          <div className="site-breadcrumb"><Link to="/">Home</Link> / <span>Alumni & Awards</span></div>
          <h1>Achievements, Awards & Alumni</h1>
          <p>Milestones earned by our students, educators, and alumni community.</p>
        </div>
      </section>
      <section className="site-section">
        <div className="site-container">
          <h2 className="site-section-title" style={{ marginBottom: '1.25rem' }}>Achievements & Recognition</h2>
          <div className="site-grid-2" style={{ marginBottom: '3rem' }}>
            {achievements.length === 0 ? (
              <div className="site-card"><div className="site-card-body">Add school awards and achievements in Admin Website Management.</div></div>
            ) : achievements.map((a, idx) => (
              <div key={idx} className="site-card">
                <div className="site-card-body">
                  <span className="site-badge site-badge-gold"><FiAward size={12} /> {a.category} · {a.year}</span>
                  <h3 style={{ marginTop: '0.5rem', color: 'var(--navy-900)' }}>{a.title}</h3>
                  <p style={{ color: 'var(--slate-600)', fontSize: '0.9rem', marginTop: '0.35rem' }}>{a.description}</p>
                </div>
              </div>
            ))}
          </div>

          <h2 className="site-section-title" style={{ marginBottom: '1.25rem' }}>Alumni Network</h2>
          {alumni.length === 0 ? (
            <div className="site-card"><div className="site-card-body" style={{ color: 'var(--slate-600)' }}>Alumni stories added via Admin Website Management will appear here.</div></div>
          ) : (
            <div className="site-grid-3">
              {alumni.map((al, idx) => (
                <div key={idx} className="site-card">
                  <div className="site-card-body">
                    <span className="site-badge">{al.batch}</span>
                    <h3 style={{ marginTop: '0.5rem', color: 'var(--navy-900)' }}>{al.name}</h3>
                    <div style={{ fontSize: '0.84rem', color: 'var(--blue-600)', fontWeight: 600 }}>{al.achievement}</div>
                    {al.quote && <p style={{ fontSize: '0.88rem', color: 'var(--slate-600)', marginTop: '0.5rem', fontStyle: 'italic' }}>&ldquo;{al.quote}&rdquo;</p>}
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

export function DownloadsPage() {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  usePageMeta('Downloads', 'Download official admission forms, circulars, syllabus PDFs, and academic calendars.');

  useEffect(() => {
    setLoading(true);
    api.get('/public/downloads', { params: { category } })
      .then((res) => setItems(res.data?.data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <SiteLayout>
      <section className="site-page-banner">
        <div className="site-container">
          <div className="site-breadcrumb"><Link to="/">Home</Link> / <span>Downloads</span></div>
          <h1>Downloads, Forms & Circulars</h1>
          <p>Access official school forms, syllabus documents, holiday lists, and guidelines.</p>
        </div>
      </section>
      <section className="site-section">
        <div className="site-container">
          <div className="site-filters">
            {['', 'Admission Form', 'Circular', 'Syllabus', 'Calendar', 'Prospectus', 'Holiday List', 'Guidelines'].map((c) => (
              <button key={c || 'all'} type="button" onClick={() => setCategory(c)} className={`site-chip${category === c ? ' active' : ''}`}>{c || 'All'}</button>
            ))}
          </div>
          {loading ? (
            <div className="site-card" style={{ height: '160px', background: 'var(--slate-100)' }} />
          ) : items.length === 0 ? (
            <div className="site-card"><div className="site-card-body" style={{ color: 'var(--slate-600)' }}>No downloadable documents published yet. Upload PDFs from Admin Website Management.</div></div>
          ) : (
            <div className="site-grid-2">
              {items.map((d) => (
                <div key={d._id} className="site-card">
                  <div className="site-card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                    <div>
                      <span className="site-badge">{d.category}</span>
                      <h3 style={{ fontSize: '1.05rem', color: 'var(--navy-900)', marginTop: '0.4rem' }}>{d.title}</h3>
                      {d.description && <p style={{ fontSize: '0.85rem', color: 'var(--slate-600)', marginTop: '0.25rem' }}>{d.description}</p>}
                    </div>
                    <a href={d.fileUrl} target="_blank" rel="noreferrer" className="site-btn site-btn-primary" style={{ padding: '0.55rem 1rem', flexShrink: 0 }}>
                      <FiDownload size={14} /> Download
                    </a>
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

export function CalendarPage() {
  const [entries, setEntries] = useState([]);
  const [type, setType] = useState('');
  const [loading, setLoading] = useState(true);
  usePageMeta('School Calendar', 'Academic calendar, examination dates, PTMs, holidays, and school events.');

  useEffect(() => {
    setLoading(true);
    api.get('/public/calendar', { params: { type } })
      .then((res) => setEntries(res.data?.data || []))
      .catch(() => setEntries([]))
      .finally(() => setLoading(false));
  }, [type]);

  return (
    <SiteLayout>
      <section className="site-page-banner">
        <div className="site-container">
          <div className="site-breadcrumb"><Link to="/">Home</Link> / <span>School Calendar</span></div>
          <h1>Academic & Event Calendar</h1>
          <p>Important academic dates, examinations, parent-teacher meetings, and holidays.</p>
        </div>
      </section>
      <section className="site-section">
        <div className="site-container">
          <div className="site-filters">
            {['', 'Academic', 'Examination', 'Holiday', 'Event', 'PTM', 'Activity'].map((t) => (
              <button key={t || 'all'} type="button" onClick={() => setType(t)} className={`site-chip${type === t ? ' active' : ''}`}>{t || 'All'}</button>
            ))}
          </div>
          {loading ? (
            <div className="site-card" style={{ height: '180px', background: 'var(--slate-100)' }} />
          ) : entries.length === 0 ? (
            <div className="site-card"><div className="site-card-body" style={{ color: 'var(--slate-600)' }}>No calendar dates published yet. Add calendar dates from Admin Website Management.</div></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {entries.map((c) => (
                <div key={c._id} className="site-card">
                  <div className="site-card-body" style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <div style={{ minWidth: '130px', fontWeight: 700, color: 'var(--navy-900)', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <FiCalendar size={15} style={{ color: 'var(--blue-600)' }} />
                      {new Date(c.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </div>
                    <span className="site-badge">{c.type}</span>
                    <div style={{ flex: 1 }}>
                      <strong style={{ color: 'var(--navy-900)' }}>{c.title}</strong>
                      {c.description && <p style={{ fontSize: '0.86rem', color: 'var(--slate-600)' }}>{c.description}</p>}
                    </div>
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

export function CareersPage() {
  const { settings } = useWebsite();
  usePageMeta('Careers', 'Teaching and administrative career opportunities at EduMatrix Pro Academy.');
  const jobs = (settings?.careers || []).filter((j) => j.isActive !== false);

  return (
    <SiteLayout>
      <section className="site-page-banner">
        <div className="site-container">
          <div className="site-breadcrumb"><Link to="/">Home</Link> / <span>Careers</span></div>
          <h1>Careers & Faculty Recruitment</h1>
          <p>Join our team of dedicated educators and school professionals.</p>
        </div>
      </section>
      <section className="site-section">
        <div className="site-container">
          {jobs.length === 0 ? (
            <div className="site-card"><div className="site-card-body" style={{ color: 'var(--slate-600)' }}>No active openings posted right now. Contact the school office to share your resume.</div></div>
          ) : (
            <div className="site-grid-2">
              {jobs.map((job, idx) => (
                <div key={idx} className="site-card">
                  <div className="site-card-body">
                    <span className="site-badge"><FiBriefcase size={12} /> {job.department} · {job.employmentType}</span>
                    <h3 style={{ marginTop: '0.5rem', color: 'var(--navy-900)' }}>{job.title}</h3>
                    <p style={{ color: 'var(--slate-600)', fontSize: '0.9rem', margin: '0.5rem 0 1rem' }}>{job.description}</p>
                    <Link to="/contact" className="site-btn site-btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>Apply / Enquire</Link>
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

export function ContactPage() {
  const { schoolInfo } = useWebsite();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  usePageMeta('Contact Us', `Reach ${schoolInfo?.schoolName || 'EduMatrix Pro Academy'} for admissions, academics, or general enquiries.`);

  const hc = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error('Name, email, and message are required');
      return;
    }
    setSending(true);
    try {
      await api.post('/public/contact', form);
      setSent(true);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      toast.success('Message sent!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <SiteLayout>
      <section className="site-page-banner">
        <div className="site-container">
          <div className="site-breadcrumb"><Link to="/">Home</Link> / <span>Contact Us</span></div>
          <h1>Contact School Office</h1>
          <p>We welcome questions from parents, students, prospective families, and educators.</p>
        </div>
      </section>
      <section className="site-section">
        <div className="site-container">
          <div className="site-grid-2">
            <div className="site-card">
              <div className="site-card-body" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <h2 style={{ fontFamily: "'Playfair Display', serif", color: 'var(--navy-900)' }}>Campus Directory</h2>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <FiMapPin size={18} style={{ color: 'var(--blue-600)', marginTop: '3px', flexShrink: 0 }} />
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>Address</div>
                    <div style={{ color: 'var(--slate-600)', fontSize: '0.92rem' }}>{schoolInfo?.address}</div>
                  </div>
                </div>
                {schoolInfo?.phone && (
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <FiPhone size={18} style={{ color: 'var(--blue-600)', marginTop: '3px', flexShrink: 0 }} />
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>Phone</div>
                      <div style={{ color: 'var(--slate-600)', fontSize: '0.92rem' }}>{schoolInfo.phone}</div>
                    </div>
                  </div>
                )}
                {schoolInfo?.email && (
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <FiMail size={18} style={{ color: 'var(--blue-600)', marginTop: '3px', flexShrink: 0 }} />
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>Email</div>
                      <div style={{ color: 'var(--slate-600)', fontSize: '0.92rem' }}>{schoolInfo.email}</div>
                    </div>
                  </div>
                )}
                <div style={{ background: 'var(--slate-50)', padding: '1rem', borderRadius: '10px', fontSize: '0.88rem', color: 'var(--slate-700)' }}>
                  <strong>Office Hours:</strong> {schoolInfo?.officeHours}
                </div>
              </div>
            </div>

            <div className="site-card" style={{ borderTop: '4px solid var(--navy-900)' }}>
              <div className="site-card-body" style={{ padding: '2rem' }}>
                <h2 style={{ fontFamily: "'Playfair Display', serif", color: 'var(--navy-900)', marginBottom: '1rem' }}>Send Us a Message</h2>
                {sent && (
                  <div style={{ background: '#dcfce7', border: '1px solid #86efac', borderRadius: '10px', padding: '0.85rem 1rem', marginBottom: '1rem', color: '#166534', fontSize: '0.9rem' }}>
                    Your enquiry has been logged cleanly for the school office.
                  </div>
                )}
                <form onSubmit={handleSubmit}>
                  <div className="site-grid-2" style={{ gap: '0.85rem' }}>
                    <div className="site-field">
                      <label className="site-label">Full Name *</label>
                      <input name="name" value={form.name} onChange={hc} className="site-input" placeholder="Your name" required />
                    </div>
                    <div className="site-field">
                      <label className="site-label">Email Address *</label>
                      <input name="email" type="email" value={form.email} onChange={hc} className="site-input" placeholder="you@example.com" required />
                    </div>
                    <div className="site-field">
                      <label className="site-label">Phone</label>
                      <input name="phone" value={form.phone} onChange={hc} className="site-input" placeholder="Phone number" />
                    </div>
                    <div className="site-field">
                      <label className="site-label">Subject</label>
                      <input name="subject" value={form.subject} onChange={hc} className="site-input" placeholder="General enquiry" />
                    </div>
                  </div>
                  <div className="site-field">
                    <label className="site-label">Message *</label>
                    <textarea name="message" rows={4} value={form.message} onChange={hc} className="site-textarea" placeholder="Write your message..." required />
                  </div>
                  <button type="submit" disabled={sending} className="site-btn site-btn-primary" style={{ width: '100%' }}>
                    <FiSend size={15} /> {sending ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import { FiBook, FiCheck, FiCalendar, FiAward } from 'react-icons/fi';
import SiteLayout from '../../components/website/SiteLayout';
import { useWebsite } from '../../context/WebsiteContext';
import usePageMeta from '../../utils/usePageMeta';

export default function AcademicsPage() {
  const { schoolInfo, settings } = useWebsite();

  usePageMeta('Academics', `Explore academic wings, curriculum framework, teaching methodology, and examination system at ${schoolInfo?.schoolName || 'EduMatrix Pro'}.`);

  const wings = settings?.academicWings || [];

  return (
    <SiteLayout>
      <section className="site-page-banner">
        <div className="site-container">
          <div className="site-breadcrumb"><Link to="/">Home</Link> / <span>Academics</span></div>
          <h1>Academics & Curriculum</h1>
          <p>Progressive academic stages from foundational early learning through senior secondary readiness.</p>
        </div>
      </section>

      {/* Academic Wings */}
      <section className="site-section">
        <div className="site-container">
          <div className="site-section-head">
            <span className="site-eyebrow">Academic Wings</span>
            <h2 className="site-section-title">Educational Stages</h2>
            <p className="site-section-sub">
              {schoolInfo?.affiliationBoard
                ? `Curriculum aligned with ${schoolInfo.affiliationBoard}${schoolInfo.affiliationNumber ? ` (Affiliation: ${schoolInfo.affiliationNumber})` : ''}.`
                : 'Editable academic program overview managed by the School Administration.'}
            </p>
          </div>
          <div className="site-grid-3">
            {wings.map((w, idx) => (
              <div key={idx} className="site-card" style={{ borderTop: '3px solid var(--blue-600)' }}>
                <div className="site-card-body">
                  <span className="site-badge" style={{ marginBottom: '0.6rem' }}><FiBook size={12} /> {w.grades}</span>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>{w.name}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--slate-600)', marginBottom: '1rem' }}>{w.summary}</p>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    {(w.focusAreas || []).map((f, i) => (
                      <li key={i} style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', fontSize: '0.84rem', color: 'var(--slate-700)' }}>
                        <FiCheck size={13} style={{ color: 'var(--blue-600)' }} /> {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Teaching Methodology & Examination */}
      <section className="site-section site-section-alt">
        <div className="site-container">
          <div className="site-grid-2">
            <div className="site-card">
              <div className="site-card-body" style={{ padding: '2rem' }}>
                <span className="site-badge" style={{ marginBottom: '0.75rem' }}>Pedagogy</span>
                <h3 style={{ fontSize: '1.3rem', color: 'var(--navy-900)', marginBottom: '0.75rem' }}>Teaching Methodology</h3>
                <p style={{ color: 'var(--slate-600)', lineHeight: 1.8 }}>{settings?.teachingMethodology}</p>
              </div>
            </div>
            <div className="site-card">
              <div className="site-card-body" style={{ padding: '2rem' }}>
                <span className="site-badge site-badge-gold" style={{ marginBottom: '0.75rem' }}>Assessment</span>
                <h3 style={{ fontSize: '1.3rem', color: 'var(--navy-900)', marginBottom: '0.75rem' }}>Examination & Evaluation</h3>
                <p style={{ color: 'var(--slate-600)', lineHeight: 1.8 }}>{settings?.examinationSystem}</p>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '2.5rem' }}>
            <Link to="/calendar" className="site-btn site-btn-primary"><FiCalendar size={15} /> View Academic Calendar</Link>
            <Link to="/downloads" className="site-btn site-btn-outline"><FiAward size={15} /> Syllabus & Circular Downloads</Link>
          </div>
        </div>
      </section>

      {/* Results & Achievements */}
      {settings?.achievements?.length > 0 && (
        <section className="site-section">
          <div className="site-container">
            <div className="site-section-head">
              <span className="site-eyebrow">Achievements</span>
              <h2 className="site-section-title">Results & Academic Distinctions</h2>
            </div>
            <div className="site-grid-2">
              {settings.achievements.map((a, idx) => (
                <div key={idx} className="site-card">
                  <div className="site-card-body">
                    <span className="site-badge site-badge-gold">{a.category} · {a.year}</span>
                    <h3 style={{ fontSize: '1.08rem', marginTop: '0.5rem', color: 'var(--navy-900)' }}>{a.title}</h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--slate-600)', marginTop: '0.35rem' }}>{a.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </SiteLayout>
  );
}

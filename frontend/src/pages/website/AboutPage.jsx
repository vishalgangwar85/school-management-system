import React from 'react';
import { Link } from 'react-router-dom';
import { FiCheckCircle, FiTarget, FiCompass, FiHeart, FiArrowRight } from 'react-icons/fi';
import SiteLayout from '../../components/website/SiteLayout';
import { useWebsite } from '../../context/WebsiteContext';
import usePageMeta from '../../utils/usePageMeta';

export default function AboutPage() {
  const { schoolInfo, settings, leadership } = useWebsite();

  usePageMeta('About School', `Learn about ${schoolInfo?.schoolName || 'EduMatrix Pro Academy'}, our vision, mission, core values, and leadership.`);

  return (
    <SiteLayout>
      <section className="site-page-banner">
        <div className="site-container">
          <div className="site-breadcrumb"><Link to="/">Home</Link> / <span>About School</span></div>
          <h1>About {schoolInfo?.schoolName}</h1>
          <p>{schoolInfo?.tagline}</p>
        </div>
      </section>

      {/* Introduction & History */}
      <section className="site-section">
        <div className="site-container">
          <div className="site-grid-2" style={{ alignItems: 'center', gap: '2.5rem' }}>
            <div>
              <span className="site-eyebrow">School Introduction & Background</span>
              <h2 className="site-section-title">Building Strong Foundations for Lifelong Learning</h2>
              <p style={{ color: 'var(--slate-600)', marginBottom: '1rem', lineHeight: 1.8 }}>{schoolInfo?.introduction}</p>
              <p style={{ color: 'var(--slate-600)', marginBottom: '1.25rem', lineHeight: 1.8 }}>{schoolInfo?.history}</p>
              <p style={{ color: 'var(--slate-700)', background: 'var(--blue-50)', padding: '1rem 1.25rem', borderRadius: '10px', borderLeft: '4px solid var(--blue-600)', fontSize: '0.92rem' }}>
                <strong>Educational Philosophy:</strong> {schoolInfo?.educationalPhilosophy}
              </p>
              {(schoolInfo?.affiliationBoard || schoolInfo?.affiliationNumber || schoolInfo?.establishedYear) && (
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1.25rem' }}>
                  {schoolInfo?.establishedYear && <span className="site-badge site-badge-navy">Est. {schoolInfo.establishedYear}</span>}
                  {schoolInfo?.affiliationBoard && <span className="site-badge">{schoolInfo.affiliationBoard}</span>}
                  {schoolInfo?.affiliationNumber && <span className="site-badge site-badge-gold">Affiliation No: {schoolInfo.affiliationNumber}</span>}
                </div>
              )}
            </div>
            <div>
              <img
                src="/images/library-hall.jpg"
                alt="School campus and reading hall"
                loading="lazy"
                style={{ width: '100%', borderRadius: '16px', boxShadow: '0 16px 36px rgba(11,29,58,0.12)' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Vision, Mission, Core Values */}
      <section className="site-section site-section-alt">
        <div className="site-container">
          <div className="site-grid-3">
            <div className="site-card">
              <div className="site-card-body">
                <div className="site-badge" style={{ marginBottom: '0.75rem' }}><FiCompass size={13} /> Our Vision</div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.6rem' }}>Looking Ahead</h3>
                <p style={{ color: 'var(--slate-600)', fontSize: '0.92rem' }}>{schoolInfo?.vision}</p>
              </div>
            </div>
            <div className="site-card">
              <div className="site-card-body">
                <div className="site-badge site-badge-gold" style={{ marginBottom: '0.75rem' }}><FiTarget size={13} /> Our Mission</div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.6rem' }}>Daily Purpose</h3>
                <p style={{ color: 'var(--slate-600)', fontSize: '0.92rem' }}>{schoolInfo?.mission}</p>
              </div>
            </div>
            <div className="site-card">
              <div className="site-card-body">
                <div className="site-badge site-badge-green" style={{ marginBottom: '0.75rem' }}><FiHeart size={13} /> Core Values</div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.6rem' }}>What Guides Us</h3>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  {(schoolInfo?.coreValues || []).map((val, idx) => (
                    <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--slate-700)' }}>
                      <FiCheckCircle size={14} style={{ color: 'var(--blue-600)', flexShrink: 0 }} /> {val}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Principal & Director Messages */}
      <section className="site-section">
        <div className="site-container">
          <div className="site-section-head">
            <span className="site-eyebrow">School Leadership</span>
            <h2 className="site-section-title">Leadership Messages</h2>
          </div>
          <div className="site-grid-2">
            <div className="site-card" style={{ borderTop: '4px solid var(--navy-900)' }}>
              <div className="site-card-body" style={{ padding: '2rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
                  {schoolInfo?.principalPhotoUrl ? (
                    <img src={schoolInfo.principalPhotoUrl} alt={schoolInfo.principalName} loading="lazy" style={{ width: '68px', height: '68px', borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--navy-900)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.25rem' }}>
                      {(schoolInfo?.principalName || 'P')[0]}
                    </div>
                  )}
                  <div>
                    <h3 style={{ fontSize: '1.15rem', color: 'var(--navy-900)' }}>{schoolInfo?.principalName}</h3>
                    <span className="site-badge">{schoolInfo?.principalDesignation || 'Principal'}</span>
                  </div>
                </div>
                <p style={{ color: 'var(--slate-600)', lineHeight: 1.8 }}>{schoolInfo?.principalMessage}</p>
              </div>
            </div>

            <div className="site-card" style={{ borderTop: '4px solid var(--gold-500)' }}>
              <div className="site-card-body" style={{ padding: '2rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
                  {schoolInfo?.directorPhotoUrl ? (
                    <img src={schoolInfo.directorPhotoUrl} alt={schoolInfo.directorName} loading="lazy" style={{ width: '68px', height: '68px', borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--gold-500)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.25rem' }}>
                      {(schoolInfo?.directorName || 'D')[0]}
                    </div>
                  )}
                  <div>
                    <h3 style={{ fontSize: '1.15rem', color: 'var(--navy-900)' }}>{schoolInfo?.directorName}</h3>
                    <span className="site-badge site-badge-gold">{schoolInfo?.directorDesignation || 'Chairman / Director'}</span>
                  </div>
                </div>
                <p style={{ color: 'var(--slate-600)', lineHeight: 1.8 }}>{schoolInfo?.directorMessage}</p>
              </div>
            </div>
          </div>

          {leadership?.length > 0 && (
            <div style={{ marginTop: '2.5rem' }}>
              <h3 style={{ fontSize: '1.25rem', color: 'var(--navy-900)', marginBottom: '1rem' }}>Leadership Directory</h3>
              <div className="site-grid-4">
                {leadership.map((l) => (
                  <div key={l._id} className="site-card">
                    <div className="site-card-body">
                      <h4 style={{ fontSize: '1rem', color: 'var(--navy-900)' }}>{l.name}</h4>
                      <div style={{ fontSize: '0.82rem', color: 'var(--blue-600)', fontWeight: 600 }}>{l.designation}</div>
                      {l.qualification && <div style={{ fontSize: '0.8rem', color: 'var(--slate-500)', marginTop: '0.25rem' }}>{l.qualification}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Infrastructure Summary */}
      <section className="site-section site-section-alt">
        <div className="site-container" style={{ textAlign: 'center' }}>
          <span className="site-eyebrow">School Infrastructure</span>
          <h2 className="site-section-title">Modern Learning Spaces</h2>
          <p className="site-section-sub" style={{ maxWidth: '660px', margin: '0 auto 2rem' }}>
            From science laboratories and libraries to athletics and safe campus transport — {settings?.facilities?.length || 0} core campus facilities are actively maintained.
          </p>
          <Link to="/facilities" className="site-btn site-btn-primary">
            Explore All Campus Facilities <FiArrowRight size={15} />
          </Link>
        </div>
      </section>
    </SiteLayout>
  );
}

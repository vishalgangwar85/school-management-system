import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiCheckCircle } from 'react-icons/fi';
import SiteLayout from '../../components/website/SiteLayout';
import { useWebsite } from '../../context/WebsiteContext';
import usePageMeta from '../../utils/usePageMeta';

export default function FacilitiesPage() {
  const { slug } = useParams();
  const { settings } = useWebsite();
  const facilities = settings?.facilities || [];
  const active = slug ? facilities.find((f) => f.slug === slug) : null;

  usePageMeta(active ? active.name : 'Campus Facilities', 'Explore school library, computer lab, science laboratories, sports complex, and transportation.');

  return (
    <SiteLayout>
      <section className="site-page-banner">
        <div className="site-container">
          <div className="site-breadcrumb">
            <Link to="/">Home</Link> / <Link to="/facilities">Facilities</Link>
            {active && <> / <span>{active.name}</span></>}
          </div>
          <h1>{active ? active.name : 'Campus Infrastructure & Facilities'}</h1>
          <p>{active ? active.description : 'Safe, modern academic and co-curricular spaces built to support student learning.'}</p>
        </div>
      </section>

      <section className="site-section">
        <div className="site-container">
          {active && (
            <div className="site-card" style={{ marginBottom: '2.5rem' }}>
              <div className="site-grid-2" style={{ alignItems: 'center' }}>
                <img src={active.imageUrl || '/images/stem-lab.jpg'} alt={active.name} style={{ width: '100%', height: '320px', objectFit: 'cover' }} />
                <div className="site-card-body" style={{ padding: '2rem' }}>
                  <span className="site-badge" style={{ marginBottom: '0.6rem' }}>{active.category}</span>
                  <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.7rem', color: 'var(--navy-900)', marginBottom: '0.75rem' }}>{active.name}</h2>
                  <p style={{ color: 'var(--slate-600)', marginBottom: '1rem', lineHeight: 1.8 }}>{active.description}</p>
                  {active.highlights?.length > 0 && (
                    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                      {active.highlights.map((h, i) => (
                        <li key={i} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', color: 'var(--slate-700)', fontSize: '0.92rem' }}>
                          <FiCheckCircle size={14} style={{ color: 'var(--blue-600)' }} /> {h}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="site-grid-3">
            {facilities.map((fac, idx) => (
              <Link key={idx} to={`/facilities/${fac.slug || ''}`} className="site-card" style={{ display: 'block' }}>
                <img src={fac.imageUrl || '/images/library-hall.jpg'} alt={fac.name} loading="lazy" className="site-card-img" />
                <div className="site-card-body">
                  <span className="site-badge" style={{ marginBottom: '0.45rem' }}>{fac.category}</span>
                  <h3 style={{ fontSize: '1.1rem', color: 'var(--navy-900)', marginBottom: '0.35rem' }}>{fac.name}</h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--slate-600)', marginBottom: '0.75rem' }}>{fac.description}</p>
                  {fac.highlights?.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                      {fac.highlights.map((h, i) => (
                        <span key={i} style={{ fontSize: '0.74rem', padding: '0.2rem 0.55rem', background: 'var(--slate-100)', borderRadius: '6px', color: 'var(--slate-700)' }}>{h}</span>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}

import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiCalendar, FiArrowLeft, FiPlay } from 'react-icons/fi';
import SiteLayout from '../../components/website/SiteLayout';
import api from '../../utils/api';
import usePageMeta from '../../utils/usePageMeta';
import { toEmbedVideoUrl, isDirectVideoFile } from '../../utils/media';

const ACTIVITY_CATEGORIES = [
  'Annual Function',
  'Sports Day',
  'Independence Day',
  'Republic Day',
  'Science Exhibition',
  'Cultural Activities',
  'Art and Craft',
  'Dance and Music',
  'Yoga',
  'Educational Trips',
  'Competitions',
  'Celebrations',
  'Student Achievements',
];

export default function ActivitiesPage() {
  const { slug } = useParams();
  const [activities, setActivities] = useState([]);
  const [detail, setDetail] = useState(null);
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);

  usePageMeta(detail ? detail.title : 'Activities & Events', 'Co-curricular events, annual celebrations, sports day, science exhibitions, yoga, and student achievements.');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    if (slug) {
      api.get('/public/activities', { params: { slug } })
        .then((res) => { if (!cancelled) setDetail(res.data?.data || null); })
        .catch(() => { if (!cancelled) setDetail(null); })
        .finally(() => { if (!cancelled) setLoading(false); });
    } else {
      setDetail(null);
      api.get('/public/activities', { params: { category } })
        .then((res) => { if (!cancelled) setActivities(res.data?.data || []); })
        .catch(() => { if (!cancelled) setActivities([]); })
        .finally(() => { if (!cancelled) setLoading(false); });
    }
    return () => { cancelled = true; };
  }, [slug, category]);

  if (slug) {
    const embedUrl = detail?.videoUrl ? toEmbedVideoUrl(detail.videoUrl) : null;
    return (
      <SiteLayout>
        <section className="site-page-banner">
          <div className="site-container">
            <div className="site-breadcrumb"><Link to="/">Home</Link> / <Link to="/activities">Activities</Link> / <span>Details</span></div>
            <h1>{detail?.title || 'Activity Details'}</h1>
            {detail && (
              <p>
                {detail.category} · {new Date(detail.eventDate || detail.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
              </p>
            )}
          </div>
        </section>
        <section className="site-section">
          <div className="site-container">
            <Link to="/activities" className="site-btn site-btn-outline" style={{ marginBottom: '1.5rem' }}>
              <FiArrowLeft size={15} /> Back to All Activities
            </Link>
            {loading ? (
              <div className="site-card" style={{ height: '280px', background: 'var(--slate-100)' }} />
            ) : !detail ? (
              <div className="site-card"><div className="site-card-body">Activity not found.</div></div>
            ) : (
              <div className="site-card">
                {detail.coverImageUrl && (
                  <img src={detail.coverImageUrl} alt={detail.title} style={{ width: '100%', maxHeight: '460px', objectFit: 'cover' }} />
                )}
                <div className="site-card-body" style={{ padding: '2rem' }}>
                  <span className="site-badge" style={{ marginBottom: '0.75rem' }}>{detail.category}</span>
                  <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.85rem', color: 'var(--navy-900)', marginBottom: '1rem' }}>{detail.title}</h2>
                  <p style={{ color: 'var(--slate-700)', lineHeight: 1.85, whiteSpace: 'pre-line', marginBottom: '1.5rem' }}>{detail.description}</p>

                  {detail.highlights?.length > 0 && (
                    <div style={{ marginBottom: '1.5rem', background: 'var(--slate-50)', padding: '1rem 1.25rem', borderRadius: '10px' }}>
                      <h4 style={{ color: 'var(--navy-900)', marginBottom: '0.5rem' }}>Event Highlights</h4>
                      <ul style={{ paddingLeft: '1.25rem', color: 'var(--slate-700)' }}>
                        {detail.highlights.map((h, i) => <li key={i}>{h}</li>)}
                      </ul>
                    </div>
                  )}

                  {detail.videoUrl && (
                    <div style={{ marginBottom: '1.5rem' }}>
                      <h4 style={{ color: 'var(--navy-900)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <FiPlay size={16} /> Event Video
                      </h4>
                      {embedUrl ? (
                        <div style={{ aspectRatio: '16/9', borderRadius: '12px', overflow: 'hidden' }}>
                          <iframe src={embedUrl} title={detail.title} style={{ width: '100%', height: '100%', border: 0 }} allowFullScreen />
                        </div>
                      ) : isDirectVideoFile(detail.videoUrl) ? (
                        <video src={detail.videoUrl} controls style={{ width: '100%', borderRadius: '12px' }} />
                      ) : (
                        <a href={detail.videoUrl} target="_blank" rel="noreferrer" className="site-btn site-btn-primary">Watch Event Video</a>
                      )}
                    </div>
                  )}

                  {detail.galleryImages?.length > 0 && (
                    <div>
                      <h4 style={{ color: 'var(--navy-900)', marginBottom: '0.75rem' }}>Event Photographs</h4>
                      <div className="site-grid-3">
                        {detail.galleryImages.map((imgUrl, i) => (
                          <img key={i} src={imgUrl} alt={`${detail.title} ${i + 1}`} loading="lazy" style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '10px' }} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <section className="site-page-banner">
        <div className="site-container">
          <div className="site-breadcrumb"><Link to="/">Home</Link> / <span>Activities & Events</span></div>
          <h1>Co-Curricular Activities & Celebrations</h1>
          <p>Annual functions, sports meets, exhibitions, cultural arts, educational trips, and student milestones.</p>
        </div>
      </section>

      <section className="site-section">
        <div className="site-container">
          <div className="site-filters">
            <button type="button" onClick={() => setCategory('')} className={`site-chip${category === '' ? ' active' : ''}`}>All Categories</button>
            {ACTIVITY_CATEGORIES.map((cat) => (
              <button key={cat} type="button" onClick={() => setCategory(cat)} className={`site-chip${category === cat ? ' active' : ''}`}>
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="site-grid-3">
              {[1, 2, 3].map((i) => <div key={i} className="site-card" style={{ height: '260px', background: 'var(--slate-100)' }} />)}
            </div>
          ) : activities.length === 0 ? (
            <div className="site-card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
              <h3 style={{ color: 'var(--navy-900)', marginBottom: '0.4rem' }}>
                {category ? `No ${category} Entries Published Yet` : 'Activities Showcase'}
              </h3>
              <p style={{ color: 'var(--slate-500)', maxWidth: '520px', margin: '0 auto' }}>
                Administrators can add photos, event dates, descriptions, and videos for any activity category from Website Management.
              </p>
            </div>
          ) : (
            <div className="site-grid-3">
              {activities.map((act) => (
                <Link key={act._id} to={`/activities/${act.slug}`} className="site-card" style={{ display: 'block' }}>
                  <img
                    src={act.coverImageUrl || '/images/sports-campus.jpg'}
                    alt={act.title}
                    loading="lazy"
                    className="site-card-img"
                  />
                  <div className="site-card-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <span className="site-badge">{act.category}</span>
                      <span style={{ fontSize: '0.76rem', color: 'var(--slate-500)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        <FiCalendar size={11} />
                        {new Date(act.eventDate || act.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>{act.title}</h3>
                    <p style={{ fontSize: '0.88rem', color: 'var(--slate-600)' }}>{act.summary || act.description.slice(0, 115)}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}

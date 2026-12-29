import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiArrowRight, FiBookOpen, FiCalendar, FiBell, FiAward, FiUsers, FiMapPin, FiPhone, FiMail, FiPlay, FiX
} from 'react-icons/fi';
import SiteLayout from '../../components/website/SiteLayout';
import { useWebsite } from '../../context/WebsiteContext';
import usePageMeta from '../../utils/usePageMeta';
import { toEmbedVideoUrl, isDirectVideoFile } from '../../utils/media';

const DEFAULT_BANNERS = [
  {
    _id: 'default-1',
    title: 'Inspiring Academic Excellence & Holistic Growth',
    subtitle: 'Empowering students across STEM, humanities, athletics, and co-curricular arts inside a safe, supportive campus.',
    imageUrl: '/images/library-hall.jpg',
    ctaText: 'Apply for Admission',
    ctaLink: '/admissions',
  },
  {
    _id: 'default-2',
    title: 'Hands-On Laboratories & Guided Innovation',
    subtitle: 'Interactive science labs, digital workstations, and faculty mentorship built for real-world curiosity.',
    imageUrl: '/images/stem-lab.jpg',
    ctaText: 'Explore Academics',
    ctaLink: '/academics',
  },
  {
    _id: 'default-3',
    title: 'Athletics, Wellness & Character Formation',
    subtitle: 'Expansive sports grounds, morning yoga, inter-house tournaments, and balanced student life.',
    imageUrl: '/images/sports-campus.jpg',
    ctaText: 'Campus Activities',
    ctaLink: '/activities',
  },
];

export default function HomePage() {
  const { schoolInfo, settings, banners, activities, events, notices, gallery } = useWebsite();
  const [slideIdx, setSlideIdx] = useState(0);
  const [lightbox, setLightbox] = useState(null);

  usePageMeta(
    schoolInfo?.schoolName || 'Home',
    schoolInfo?.seo?.metaDescription || schoolInfo?.introduction
  );

  const slides = banners?.length > 0 ? banners : DEFAULT_BANNERS;

  useEffect(() => {
    if (slides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const activeSlide = slides[slideIdx % slides.length] || DEFAULT_BANNERS[0];
  const stats = schoolInfo?.campusStats?.length > 0 ? schoolInfo.campusStats : [];
  const wings = settings?.academicWings || [];
  const facilities = settings?.facilities || [];
  const showSec = settings?.sections || {};

  return (
    <SiteLayout>
      {/* Hero Banner */}
      <section className="site-hero">
        <img
          src={activeSlide.imageUrl || '/images/library-hall.jpg'}
          alt={activeSlide.title}
          className="site-hero-bg"
        />
        <div className="site-hero-overlay" />
        <div className="site-container">
          <div className="site-hero-content">
            <div className="site-hero-pill">
              {schoolInfo?.establishedYear ? `Est. ${schoolInfo.establishedYear} · ` : ''}
              {schoolInfo?.affiliationBoard ? `${schoolInfo.affiliationBoard} · ` : ''}
              {schoolInfo?.gradesOffered || 'School & Digital Campus'}
            </div>
            <h1>{banners?.length > 0 ? activeSlide.title : (settings?.heroHeadline || activeSlide.title)}</h1>
            <p>{banners?.length > 0 ? activeSlide.subtitle : (settings?.heroSubheadline || schoolInfo?.introduction)}</p>
            <div className="site-hero-actions">
              <Link to={activeSlide.ctaLink || '/admissions'} className="site-btn site-btn-gold">
                {settings?.primaryCtaText || activeSlide.ctaText || 'Apply for Admission'} <FiArrowRight size={16} />
              </Link>
              <Link to="/about" className="site-btn site-btn-outline-light">
                {settings?.secondaryCtaText || 'Explore School'}
              </Link>
            </div>
            {slides.length > 1 && (
              <div className="site-hero-dots" aria-label="Banner slides">
                {slides.map((s, idx) => (
                  <button
                    key={s._id || idx}
                    type="button"
                    className={`site-hero-dot${idx === slideIdx % slides.length ? ' active' : ''}`}
                    onClick={() => setSlideIdx(idx)}
                    aria-label={`Show banner ${idx + 1}`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Highlights Strip */}
      {stats.length > 0 && (
        <section className="site-stats-bar">
          <div className="site-container">
            <div className="site-stats-grid">
              {stats.slice(0, 4).map((st, idx) => (
                <div key={idx} className="site-stat-box">
                  <div className="site-stat-value">{st.value}</div>
                  <div className="site-stat-label">{st.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* About & Principal Welcome */}
      <section className="site-section">
        <div className="site-container">
          <div className="site-grid-2" style={{ alignItems: 'center', gap: '3rem' }}>
            <div>
              <span className="site-eyebrow">About Our Institution</span>
              <h2 className="site-section-title">{schoolInfo?.schoolName}</h2>
              <p style={{ color: 'var(--slate-600)', marginBottom: '1rem', lineHeight: 1.8 }}>
                {schoolInfo?.introduction}
              </p>
              <p style={{ color: 'var(--slate-600)', marginBottom: '1.5rem', lineHeight: 1.8 }}>
                {schoolInfo?.history}
              </p>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Link to="/about" className="site-btn site-btn-primary">
                  Discover Our Story <FiArrowRight size={15} />
                </Link>
                <Link to="/faculty" className="site-btn site-btn-outline">
                  Meet Leadership & Faculty
                </Link>
              </div>
            </div>

            <div className="site-card" style={{ borderTop: '4px solid var(--gold-500)' }}>
              <div className="site-card-body" style={{ padding: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                  {schoolInfo?.principalPhotoUrl ? (
                    <img
                      src={schoolInfo.principalPhotoUrl}
                      alt={schoolInfo.principalName}
                      loading="lazy"
                      style={{ width: '72px', height: '72px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--blue-100)' }}
                    />
                  ) : (
                    <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--navy-900)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: '1.4rem', flexShrink: 0 }}>
                      {(schoolInfo?.principalName || 'P')[0]}
                    </div>
                  )}
                  <div>
                    <span className="site-badge site-badge-gold">Principal&apos;s Message</span>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--navy-900)', marginTop: '0.25rem' }}>
                      {schoolInfo?.principalName}
                    </h3>
                    <div style={{ fontSize: '0.82rem', color: 'var(--slate-500)' }}>
                      {schoolInfo?.principalDesignation || 'Principal'}
                    </div>
                  </div>
                </div>
                <blockquote style={{ color: 'var(--slate-700)', fontStyle: 'italic', lineHeight: 1.8, borderLeft: '3px solid var(--gold-500)', paddingLeft: '1rem' }}>
                  &ldquo;{schoolInfo?.principalMessage}&rdquo;
                </blockquote>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Academic Programs */}
      <section className="site-section site-section-alt">
        <div className="site-container">
          <div className="site-section-head">
            <span className="site-eyebrow">Academic Structure</span>
            <h2 className="site-section-title">Structured Learning Across Every Stage</h2>
            <p className="site-section-sub">
              {settings?.teachingMethodology}
            </p>
          </div>
          <div className="site-grid-3">
            {wings.slice(0, 6).map((wing, idx) => (
              <div key={idx} className="site-card">
                <div className="site-card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <span className="site-badge"><FiBookOpen size={12} /> {wing.grades}</span>
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>{wing.name}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--slate-600)', marginBottom: '1rem' }}>{wing.summary}</p>
                  {wing.focusAreas?.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                      {wing.focusAreas.map((f, i) => (
                        <span key={i} style={{ fontSize: '0.75rem', padding: '0.2rem 0.55rem', borderRadius: '6px', background: 'var(--slate-100)', color: 'var(--slate-700)' }}>
                          {f}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <Link to="/academics" className="site-btn site-btn-primary">
              View Full Curriculum & Examination System <FiArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* Facilities Showcase */}
      <section className="site-section">
        <div className="site-container">
          <div className="site-section-head">
            <span className="site-eyebrow">Campus Facilities</span>
            <h2 className="site-section-title">Designed for Discovery, Safety & Wellness</h2>
            <p className="site-section-sub">Explore our laboratories, reading rooms, athletic grounds, and campus support infrastructure.</p>
          </div>
          <div className="site-grid-3">
            {facilities.slice(0, 6).map((fac, idx) => (
              <Link key={idx} to={`/facilities/${fac.slug || ''}`} className="site-card" style={{ display: 'block' }}>
                <img
                  src={fac.imageUrl || '/images/stem-lab.jpg'}
                  alt={fac.name}
                  loading="lazy"
                  className="site-card-img"
                />
                <div className="site-card-body">
                  <span className="site-badge" style={{ marginBottom: '0.5rem' }}>{fac.category || 'Campus'}</span>
                  <h3 style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.4rem' }}>{fac.name}</h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--slate-600)' }}>{fac.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Announcements & Upcoming Events */}
      {(showSec.showAnnouncements !== false || showSec.showEvents !== false) && (
        <section className="site-section site-section-alt">
          <div className="site-container">
            <div className="site-grid-2">
              {/* Latest Announcements */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <div>
                    <span className="site-eyebrow"><FiBell size={11} /> Notice Board</span>
                    <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.65rem', color: 'var(--navy-900)' }}>Latest Announcements</h2>
                  </div>
                  <Link to="/notices" style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--blue-600)' }}>All Notices →</Link>
                </div>
                {notices.length === 0 ? (
                  <div className="site-card"><div className="site-card-body" style={{ color: 'var(--slate-500)' }}>No notices published yet. Admins can publish circulars & notices from Website Management.</div></div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    {notices.slice(0, 4).map((n) => (
                      <div key={n._id} className="site-card">
                        <div className="site-card-body" style={{ padding: '1rem 1.25rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                            <span className="site-badge">{n.category}</span>
                            <span style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>
                              {new Date(n.publishDate || n.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </span>
                          </div>
                          <h4 style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.25rem' }}>{n.title}</h4>
                          <p style={{ fontSize: '0.86rem', color: 'var(--slate-600)' }}>
                            {n.content.length > 120 ? `${n.content.slice(0, 120)}...` : n.content}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Upcoming Events */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <div>
                    <span className="site-eyebrow"><FiCalendar size={11} /> Calendar & Events</span>
                    <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.65rem', color: 'var(--navy-900)' }}>Upcoming Events</h2>
                  </div>
                  <Link to="/calendar" style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--blue-600)' }}>Full Calendar →</Link>
                </div>
                {events.length === 0 ? (
                  <div className="site-card"><div className="site-card-body" style={{ color: 'var(--slate-500)' }}>No upcoming events scheduled yet. Add school events via Website Management.</div></div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    {events.slice(0, 4).map((ev) => (
                      <div key={ev._id} className="site-card">
                        <div className="site-card-body" style={{ padding: '1rem 1.25rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                          <div style={{ width: '56px', height: '56px', borderRadius: '10px', background: 'var(--navy-900)', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <span style={{ fontSize: '1.1rem', fontWeight: 800, lineHeight: 1 }}>{new Date(ev.eventDate).getDate()}</span>
                            <span style={{ fontSize: '0.68rem', textTransform: 'uppercase', color: '#fde68a' }}>
                              {new Date(ev.eventDate).toLocaleString('en-IN', { month: 'short' })}
                            </span>
                          </div>
                          <div>
                            <h4 style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--navy-900)' }}>{ev.title}</h4>
                            <div style={{ fontSize: '0.8rem', color: 'var(--slate-500)' }}>
                              {ev.venue || 'Campus'}{ev.time ? ` · ${ev.time}` : ''}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Activities Preview */}
      {activities.length > 0 && (
        <section className="site-section">
          <div className="site-container">
            <div className="site-section-head">
              <span className="site-eyebrow">Campus Life</span>
              <h2 className="site-section-title">Recent School Activities</h2>
              <p className="site-section-sub">Co-curricular celebrations, exhibitions, athletics, cultural arts, and student milestones.</p>
            </div>
            <div className="site-grid-3">
              {activities.slice(0, 3).map((act) => (
                <Link key={act._id} to={`/activities/${act.slug}`} className="site-card" style={{ display: 'block' }}>
                  <img
                    src={act.coverImageUrl || '/images/sports-campus.jpg'}
                    alt={act.title}
                    loading="lazy"
                    className="site-card-img"
                  />
                  <div className="site-card-body">
                    <span className="site-badge" style={{ marginBottom: '0.5rem' }}>{act.category}</span>
                    <h3 style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>{act.title}</h3>
                    <p style={{ fontSize: '0.86rem', color: 'var(--slate-600)' }}>{act.summary || act.description.slice(0, 110)}</p>
                  </div>
                </Link>
              ))}
            </div>
            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
              <Link to="/activities" className="site-btn site-btn-outline">Explore All Activities <FiArrowRight size={15} /></Link>
            </div>
          </div>
        </section>
      )}

      {/* Gallery Preview */}
      {showSec.showGallery !== false && (
        <section className="site-section site-section-alt">
          <div className="site-container">
            <div className="site-section-head">
              <span className="site-eyebrow">Photo & Video Gallery</span>
              <h2 className="site-section-title">Life Across Our Campus</h2>
              <p className="site-section-sub">Highlights from laboratories, reading halls, athletic events, and school celebrations.</p>
            </div>
            <div className="site-grid-4">
              {(gallery.length > 0 ? gallery.slice(0, 4) : [
                { _id: 'g1', title: 'STEM & Robotics Lab', mediaType: 'image', url: '/images/stem-lab.jpg', category: 'Academics' },
                { _id: 'g2', title: 'Central Reading Library', mediaType: 'image', url: '/images/library-hall.jpg', category: 'Campus' },
                { _id: 'g3', title: 'Sports Track & Grounds', mediaType: 'image', url: '/images/sports-campus.jpg', category: 'Sports' },
                { _id: 'g4', title: 'Science Discovery Session', mediaType: 'image', url: '/images/stem-lab.jpg', category: 'STEM' },
              ]).map((item) => (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => setLightbox(item)}
                  className="site-card"
                  style={{ textAlign: 'left', cursor: 'pointer', padding: 0 }}
                >
                  <div style={{ position: 'relative' }}>
                    <img
                      src={item.mediaType === 'video' ? (item.thumbnailUrl || '/images/sports-campus.jpg') : item.url}
                      alt={item.title}
                      loading="lazy"
                      className="site-card-img"
                      style={{ height: '180px' }}
                    />
                    {item.mediaType === 'video' && (
                      <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(7,20,43,0.45)', color: '#fff' }}>
                        <FiPlay size={32} />
                      </span>
                    )}
                  </div>
                  <div className="site-card-body" style={{ padding: '0.9rem 1rem' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--blue-600)', fontWeight: 700 }}>{item.category}</div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--navy-900)' }}>{item.title}</div>
                  </div>
                </button>
              ))}
            </div>
            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
              <Link to="/gallery" className="site-btn site-btn-primary">Open Full Gallery <FiArrowRight size={15} /></Link>
            </div>
          </div>
        </section>
      )}

      {/* Achievements & Testimonials */}
      {((settings?.achievements?.length > 0) || (showSec.showTestimonials !== false && settings?.testimonials?.length > 0)) && (
        <section className="site-section">
          <div className="site-container">
            {settings?.achievements?.length > 0 && (
              <div style={{ marginBottom: '3.5rem' }}>
                <div className="site-section-head">
                  <span className="site-eyebrow"><FiAward size={11} /> Recognition</span>
                  <h2 className="site-section-title">School Highlights & Milestones</h2>
                </div>
                <div className="site-grid-2">
                  {settings.achievements.map((a, idx) => (
                    <div key={idx} className="site-card">
                      <div className="site-card-body">
                        <span className="site-badge site-badge-gold" style={{ marginBottom: '0.5rem' }}>{a.category} · {a.year}</span>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>{a.title}</h3>
                        <p style={{ fontSize: '0.9rem', color: 'var(--slate-600)' }}>{a.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {showSec.showTestimonials !== false && settings?.testimonials?.length > 0 && (
              <div>
                <div className="site-section-head">
                  <span className="site-eyebrow"><FiUsers size={11} /> Community Voices</span>
                  <h2 className="site-section-title">From Parents & Educators</h2>
                </div>
                <div className="site-grid-2">
                  {settings.testimonials.map((t, idx) => (
                    <div key={idx} className="site-card">
                      <div className="site-card-body">
                        <div style={{ color: '#d97706', marginBottom: '0.6rem', fontSize: '0.95rem' }}>{'★'.repeat(t.rating || 5)}</div>
                        <p style={{ color: 'var(--slate-700)', fontStyle: 'italic', marginBottom: '1rem' }}>&ldquo;{t.quote}&rdquo;</p>
                        <div style={{ fontWeight: 700, color: 'var(--navy-900)', fontSize: '0.92rem' }}>{t.name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--slate-500)' }}>{t.role}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Admissions & Contact Strip */}
      <section className="site-section site-section-navy">
        <div className="site-container">
          <div className="site-grid-2" style={{ alignItems: 'center' }}>
            <div>
              <span className="site-eyebrow">Admissions & Enquiries</span>
              <h2 className="site-section-title">Begin Your Child&apos;s Learning Journey</h2>
              <p className="site-section-sub" style={{ marginBottom: '1.5rem' }}>
                Submit an online admission enquiry, schedule a campus visit, or contact our school office directly.
              </p>
              <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
                <Link to="/admissions" className="site-btn site-btn-gold">Apply for Admission <FiArrowRight size={15} /></Link>
                <Link to="/contact" className="site-btn site-btn-outline-light">Contact Us</Link>
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '14px', padding: '1.75rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: '#fff' }}>Campus Contact Details</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.9rem', color: '#e2e8f0' }}>
                <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
                  <FiMapPin size={16} style={{ marginTop: '3px', color: '#fbbf24', flexShrink: 0 }} />
                  <span>{schoolInfo?.address}</span>
                </div>
                {schoolInfo?.phone && (
                  <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                    <FiPhone size={16} style={{ color: '#fbbf24', flexShrink: 0 }} />
                    <span>{schoolInfo.phone}</span>
                  </div>
                )}
                {schoolInfo?.email && (
                  <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                    <FiMail size={16} style={{ color: '#fbbf24', flexShrink: 0 }} />
                    <span>{schoolInfo.email}</span>
                  </div>
                )}
                <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                  Office Hours: {schoolInfo?.officeHours}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Media Lightbox */}
      {lightbox && (
        <div className="site-modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setLightbox(null); }}>
          <div className="site-modal-box">
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close lightbox"
              style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', zIndex: 5, width: '34px', height: '34px', borderRadius: '50%', border: 'none', background: 'rgba(7,20,43,0.8)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <FiX size={18} />
            </button>
            {lightbox.mediaType === 'video' ? (
              <div style={{ aspectRatio: '16/9', background: '#000' }}>
                {toEmbedVideoUrl(lightbox.url) ? (
                  <iframe
                    src={toEmbedVideoUrl(lightbox.url)}
                    title={lightbox.title}
                    style={{ width: '100%', height: '100%', border: 0 }}
                    allowFullScreen
                  />
                ) : isDirectVideoFile(lightbox.url) ? (
                  <video src={lightbox.url} controls style={{ width: '100%', height: '100%' }} />
                ) : (
                  <div style={{ color: '#fff', padding: '2rem', textAlign: 'center' }}>
                    <a href={lightbox.url} target="_blank" rel="noreferrer" className="site-btn site-btn-gold">Open Video</a>
                  </div>
                )}
              </div>
            ) : (
              <img src={lightbox.url} alt={lightbox.title} style={{ width: '100%', maxHeight: '72vh', objectFit: 'contain', background: '#0f172a', display: 'block' }} />
            )}
            <div style={{ padding: '1rem 1.25rem' }}>
              <span className="site-badge">{lightbox.category}</span>
              <h3 style={{ marginTop: '0.4rem', color: 'var(--navy-900)' }}>{lightbox.title}</h3>
              {lightbox.caption && <p style={{ fontSize: '0.88rem', color: 'var(--slate-600)', marginTop: '0.25rem' }}>{lightbox.caption}</p>}
            </div>
          </div>
        </div>
      )}
    </SiteLayout>
  );
}

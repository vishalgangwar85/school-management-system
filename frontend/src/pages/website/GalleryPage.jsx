import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiImage, FiVideo, FiPlay, FiX, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import SiteLayout from '../../components/website/SiteLayout';
import api from '../../utils/api';
import usePageMeta from '../../utils/usePageMeta';
import { toEmbedVideoUrl, isDirectVideoFile } from '../../utils/media';

const DEFAULT_MEDIA = [
  { _id: 'def-1', title: 'Science & Robotics STEM Lab', mediaType: 'image', category: 'Academics', url: '/images/stem-lab.jpg', caption: 'Hands-on science and robotics laboratory workstations.' },
  { _id: 'def-2', title: 'Central Reading Hall & Library', mediaType: 'image', category: 'Campus Life', url: '/images/library-hall.jpg', caption: 'Quiet reading and academic research hall.' },
  { _id: 'def-3', title: 'Athletics & Sports Complex', mediaType: 'image', category: 'Sports', url: '/images/sports-campus.jpg', caption: 'Track and outdoor athletic field.' },
];

export default function GalleryPage() {
  const [albums, setAlbums] = useState([]);
  const [items, setItems] = useState([]);
  const [mediaType, setMediaType] = useState('');
  const [albumId, setAlbumId] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeIdx, setActiveIdx] = useState(-1);

  usePageMeta('Gallery', 'Browse EduMatrix Pro photo albums, campus highlights, and video gallery.');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.get('/public/gallery')
      .then((res) => {
        if (cancelled) return;
        setAlbums(res.data?.data?.albums || []);
        setItems(res.data?.data?.items || []);
      })
      .catch(() => {
        if (!cancelled) { setAlbums([]); setItems([]); }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const displayPool = items.length > 0 ? items : DEFAULT_MEDIA;
  const categories = Array.from(new Set(displayPool.map((i) => i.category).filter(Boolean)));

  const filtered = displayPool.filter((i) => {
    if (mediaType && i.mediaType !== mediaType) return false;
    if (albumId && (i.album?._id || i.album) !== albumId) return false;
    if (category && i.category !== category) return false;
    return true;
  });

  const activeItem = activeIdx >= 0 && activeIdx < filtered.length ? filtered[activeIdx] : null;

  return (
    <SiteLayout>
      <section className="site-page-banner">
        <div className="site-container">
          <div className="site-breadcrumb"><Link to="/">Home</Link> / <span>Gallery</span></div>
          <h1>Photo & Video Gallery</h1>
          <p>Event-wise albums, campus photography, and school activity videos.</p>
        </div>
      </section>

      <section className="site-section">
        <div className="site-container">
          {/* Media Type + Category Filters */}
          <div className="site-filters" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <button type="button" onClick={() => setMediaType('')} className={`site-chip${mediaType === '' ? ' active' : ''}`}>All Media</button>
              <button type="button" onClick={() => setMediaType('image')} className={`site-chip${mediaType === 'image' ? ' active' : ''}`}><FiImage size={13} /> Image Gallery</button>
              <button type="button" onClick={() => setMediaType('video')} className={`site-chip${mediaType === 'video' ? ' active' : ''}`}><FiVideo size={13} /> Video Gallery</button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="site-select" style={{ width: 'auto', minWidth: '160px' }}>
                <option value="">All Categories</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {albums.length > 0 && (
                <select value={albumId} onChange={(e) => setAlbumId(e.target.value)} className="site-select" style={{ width: 'auto', minWidth: '180px' }}>
                  <option value="">All Albums</option>
                  {albums.map((a) => <option key={a._id} value={a._id}>{a.title}</option>)}
                </select>
              )}
            </div>
          </div>

          {/* Event Albums strip */}
          {albums.length > 0 && (
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.85rem' }}>Event Albums</h3>
              <div className="site-grid-4">
                {albums.map((alb) => (
                  <button
                    key={alb._id}
                    type="button"
                    onClick={() => setAlbumId((prev) => (prev === alb._id ? '' : alb._id))}
                    className="site-card"
                    style={{ textAlign: 'left', padding: 0, cursor: 'pointer', borderColor: albumId === alb._id ? 'var(--blue-600)' : undefined }}
                  >
                    <img src={alb.coverImageUrl || '/images/library-hall.jpg'} alt={alb.title} loading="lazy" className="site-card-img" style={{ height: '140px' }} />
                    <div className="site-card-body" style={{ padding: '0.85rem 1rem' }}>
                      <span className="site-badge">{alb.category}</span>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900)', marginTop: '0.35rem', fontSize: '0.94rem' }}>{alb.title}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Gallery Grid */}
          {loading ? (
            <div className="site-grid-3">
              {[1, 2, 3].map((i) => <div key={i} className="site-card" style={{ height: '240px', background: 'var(--slate-100)' }} />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="site-card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
              <h3 style={{ color: 'var(--navy-900)', marginBottom: '0.35rem' }}>No Matching Media Found</h3>
              <p style={{ color: 'var(--slate-500)' }}>Try clearing filters or upload images and videos from Admin Website Management.</p>
            </div>
          ) : (
            <div className="site-grid-3">
              {filtered.map((item, idx) => (
                <button
                  key={item._id || idx}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className="site-card"
                  style={{ textAlign: 'left', padding: 0, cursor: 'pointer' }}
                >
                  <div style={{ position: 'relative' }}>
                    <img
                      src={item.mediaType === 'video' ? (item.thumbnailUrl || '/images/sports-campus.jpg') : item.url}
                      alt={item.title}
                      loading="lazy"
                      className="site-card-img"
                    />
                    {item.mediaType === 'video' && (
                      <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(7,20,43,0.45)', color: '#fff' }}>
                        <FiPlay size={36} />
                      </span>
                    )}
                  </div>
                  <div className="site-card-body" style={{ padding: '1rem 1.15rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <span className="site-badge">{item.category || 'Gallery'}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--slate-500)', textTransform: 'uppercase' }}>{item.mediaType}</span>
                    </div>
                    <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--navy-900)' }}>{item.title}</h4>
                    {item.caption && <p style={{ fontSize: '0.84rem', color: 'var(--slate-600)', marginTop: '0.25rem' }}>{item.caption}</p>}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox & Video Player */}
      {activeItem && (
        <div className="site-modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setActiveIdx(-1); }}>
          <div className="site-modal-box">
            <button
              type="button"
              onClick={() => setActiveIdx(-1)}
              aria-label="Close"
              style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', zIndex: 10, width: '34px', height: '34px', borderRadius: '50%', border: 'none', background: 'rgba(7,20,43,0.8)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <FiX size={18} />
            </button>

            {activeItem.mediaType === 'video' ? (
              <div style={{ aspectRatio: '16/9', background: '#000' }}>
                {toEmbedVideoUrl(activeItem.url) ? (
                  <iframe src={toEmbedVideoUrl(activeItem.url)} title={activeItem.title} style={{ width: '100%', height: '100%', border: 0 }} allowFullScreen />
                ) : isDirectVideoFile(activeItem.url) ? (
                  <video src={activeItem.url} controls style={{ width: '100%', height: '100%' }} />
                ) : (
                  <div style={{ color: '#fff', padding: '3rem', textAlign: 'center' }}>
                    <a href={activeItem.url} target="_blank" rel="noreferrer" className="site-btn site-btn-gold">Open Video Link</a>
                  </div>
                )}
              </div>
            ) : (
              <img src={activeItem.url} alt={activeItem.title} style={{ width: '100%', maxHeight: '72vh', objectFit: 'contain', background: '#0f172a', display: 'block' }} />
            )}

            <div style={{ padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <div>
                <span className="site-badge">{activeItem.category}</span>
                <h3 style={{ color: 'var(--navy-900)', marginTop: '0.35rem' }}>{activeItem.title}</h3>
                {activeItem.caption && <p style={{ fontSize: '0.88rem', color: 'var(--slate-600)' }}>{activeItem.caption}</p>}
              </div>
              {filtered.length > 1 && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="button" className="site-btn site-btn-outline" style={{ padding: '0.45rem 0.75rem' }} onClick={() => setActiveIdx((activeIdx - 1 + filtered.length) % filtered.length)}>
                    <FiChevronLeft size={16} /> Prev
                  </button>
                  <button type="button" className="site-btn site-btn-outline" style={{ padding: '0.45rem 0.75rem' }} onClick={() => setActiveIdx((activeIdx + 1) % filtered.length)}>
                    Next <FiChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </SiteLayout>
  );
}

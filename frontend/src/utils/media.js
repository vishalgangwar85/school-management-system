const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com']);
const VIMEO_HOSTS = new Set(['vimeo.com', 'www.vimeo.com', 'player.vimeo.com']);
const VIDEO_ID_RE = /^[A-Za-z0-9_-]{6,20}$/;

export const isSafeHttpUrl = (rawUrl) => {
  if (!rawUrl) return false;
  const s = String(rawUrl).trim();
  if (!s) return false;
  if (s.startsWith('/') && !s.startsWith('//')) return true;
  try {
    const u = new URL(s);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
};

export const toEmbedVideoUrl = (rawUrl) => {
  if (!rawUrl) return null;
  const url = String(rawUrl).trim();
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    const host = u.hostname.toLowerCase();

    if (YOUTUBE_HOSTS.has(host)) {
      const v = u.searchParams.get('v');
      if (v && VIDEO_ID_RE.test(v)) return `https://www.youtube.com/embed/${v}`;
      if (u.pathname.startsWith('/embed/')) {
        const id = u.pathname.split('/')[2];
        if (id && VIDEO_ID_RE.test(id)) return `https://www.youtube.com/embed/${id}`;
      }
      if (u.pathname.startsWith('/shorts/')) {
        const id = u.pathname.split('/')[2];
        if (id && VIDEO_ID_RE.test(id)) return `https://www.youtube.com/embed/${id}`;
      }
    }
    if (host === 'youtu.be') {
      const id = u.pathname.replace(/^\/+/, '').split('/')[0];
      if (id && VIDEO_ID_RE.test(id)) return `https://www.youtube.com/embed/${id}`;
    }
    if (VIMEO_HOSTS.has(host)) {
      const parts = u.pathname.split('/').filter(Boolean);
      const id = parts[0] === 'video' ? parts[1] : parts[0];
      if (id && /^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}`;
    }
  } catch {
    return null;
  }
  return null;
};

export const isDirectVideoFile = (url = '') =>
  isSafeHttpUrl(url) && /\.(mp4|webm|ogg)(\?.*)?$/i.test(String(url));

import { isSafeHttpUrl, toEmbedVideoUrl, isDirectVideoFile } from './media';

describe('media utilities', () => {
  test('isSafeHttpUrl accepts safe URLs and rejects javascript/data/protocol-relative', () => {
    expect(isSafeHttpUrl('https://example.com/file.pdf')).toBe(true);
    expect(isSafeHttpUrl('http://example.com')).toBe(true);
    expect(isSafeHttpUrl('/uploads/doc.pdf')).toBe(true);
    expect(isSafeHttpUrl('//evil.example/x')).toBe(false);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,hi')).toBe(false);
  });

  test('toEmbedVideoUrl allows valid YouTube/Vimeo links and rejects spoofed hostnames', () => {
    expect(toEmbedVideoUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe(
      'https://www.youtube.com/embed/dQw4w9WgXcQ'
    );
    expect(toEmbedVideoUrl('https://youtu.be/dQw4w9WgXcQ')).toBe(
      'https://www.youtube.com/embed/dQw4w9WgXcQ'
    );
    expect(toEmbedVideoUrl('https://vimeo.com/123456789')).toBe(
      'https://player.vimeo.com/video/123456789'
    );
    expect(toEmbedVideoUrl('https://evil-youtube.com/watch?v=dQw4w9WgXcQ')).toBeNull();
    expect(toEmbedVideoUrl('https://youtube.com.evil.com/embed/dQw4w9WgXcQ')).toBeNull();
    expect(toEmbedVideoUrl('javascript:alert(1)')).toBeNull();
  });

  test('isDirectVideoFile checks safe URL and video extension', () => {
    expect(isDirectVideoFile('https://example.com/video.mp4')).toBe(true);
    expect(isDirectVideoFile('javascript:alert(1)//.mp4')).toBe(false);
  });
});

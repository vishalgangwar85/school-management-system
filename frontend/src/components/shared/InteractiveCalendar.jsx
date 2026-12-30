import React, { useMemo, useState } from 'react';
import { FiCalendar, FiChevronLeft, FiChevronRight, FiX } from 'react-icons/fi';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const sameUtcDateKey = (dateObj) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const entryDateKey = (raw) => {
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
};

export default function InteractiveCalendar({ entries = [], variant = 'dark', loading = false }) {
  const isLight = variant === 'light';
  const [viewMode, setViewMode] = useState('month'); // 'month' | 'week' | 'list'
  const [cursorDate, setCursorDate] = useState(() => new Date());
  const [typeFilter, setTypeFilter] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);

  const categories = useMemo(() => {
    const set = new Set(entries.map((e) => e.type).filter(Boolean));
    return Array.from(set).sort();
  }, [entries]);

  const filtered = useMemo(
    () => (typeFilter ? entries.filter((e) => e.type === typeFilter) : entries),
    [entries, typeFilter]
  );

  const eventsByDay = useMemo(() => {
    const map = new Map();
    for (const item of filtered) {
      const k = entryDateKey(item.date);
      if (!k) continue;
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(item);
    }
    return map;
  }, [filtered]);

  const monthCells = useMemo(() => {
    const y = cursorDate.getFullYear();
    const m = cursorDate.getMonth();
    const first = new Date(y, m, 1);
    const startOffset = first.getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < startOffset; i += 1) cells.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) cells.push(new Date(y, m, d));
    return cells;
  }, [cursorDate]);

  const weekDays = useMemo(() => {
    const base = new Date(cursorDate);
    base.setDate(base.getDate() - base.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      return d;
    });
  }, [cursorDate]);

  const shiftPeriod = (dir) => {
    const next = new Date(cursorDate);
    if (viewMode === 'week') next.setDate(next.getDate() + dir * 7);
    else next.setMonth(next.getMonth() + dir);
    setCursorDate(next);
  };

  const borderColor = isLight ? '#e2e8f0' : 'rgba(255,255,255,0.08)';
  const cardBg = isLight ? '#ffffff' : 'rgba(13,21,41,0.75)';
  const mutedBg = isLight ? '#f8fafc' : 'rgba(255,255,255,0.03)';
  const headingColor = isLight ? '#0b1d3a' : '#f1f5f9';
  const subColor = isLight ? '#475569' : '#94a3b8';

  return (
    <div style={{ background: cardBg, border: `1px solid ${borderColor}`, borderRadius: 12, padding: '1.25rem' }}>
      {/* Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button type="button" onClick={() => shiftPeriod(-1)} className={isLight ? 'site-btn site-btn-outline' : 'btn btn-ghost btn-sm'} style={isLight ? { padding: '0.4rem 0.7rem' } : undefined}>
            <FiChevronLeft />
          </button>
          <h3 style={{ margin: 0, fontWeight: 700, fontSize: '1.05rem', color: headingColor, minWidth: 165, textAlign: 'center' }}>
            {viewMode === 'week'
              ? `${weekDays[0].toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} – ${weekDays[6].toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`
              : `${MONTHS[cursorDate.getMonth()]} ${cursorDate.getFullYear()}`}
          </h3>
          <button type="button" onClick={() => shiftPeriod(1)} className={isLight ? 'site-btn site-btn-outline' : 'btn btn-ghost btn-sm'} style={isLight ? { padding: '0.4rem 0.7rem' } : undefined}>
            <FiChevronRight />
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
          {['month', 'week', 'list'].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setViewMode(m)}
              className={isLight ? `site-chip${viewMode === m ? ' active' : ''}` : `filter-chip${viewMode === m ? ' active' : ''}`}
              style={{ textTransform: 'capitalize' }}
            >
              {m} View
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter Chips */}
      {categories.length > 0 && (
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <button
            type="button"
            onClick={() => setTypeFilter('')}
            className={isLight ? `site-chip${typeFilter === '' ? ' active' : ''}` : `filter-chip${typeFilter === '' ? ' active' : ''}`}
          >
            All ({entries.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setTypeFilter(cat)}
              className={isLight ? `site-chip${typeFilter === cat ? ' active' : ''}` : `filter-chip${typeFilter === cat ? ' active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: subColor }}>Loading calendar...</div>
      ) : viewMode === 'month' ? (
        <div style={{ overflowX: 'auto' }}>
          <div style={{ minWidth: 640 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginBottom: 4 }}>
              {WEEKDAYS.map((w) => (
                <div key={w} style={{ textAlign: 'center', fontSize: '0.72rem', fontWeight: 700, color: subColor, padding: '0.35rem 0' }}>{w}</div>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
              {monthCells.map((dayObj, idx) => {
                if (!dayObj) {
                  return <div key={`empty-${idx}`} style={{ minHeight: 78, background: mutedBg, borderRadius: 6, opacity: 0.4 }} />;
                }
                const key = sameUtcDateKey(dayObj);
                const dayEvents = eventsByDay.get(key) || [];
                const isToday = key === sameUtcDateKey(new Date());
                return (
                  <div
                    key={key}
                    style={{
                      minHeight: 82,
                      padding: '0.35rem',
                      borderRadius: 6,
                      border: `1px solid ${isToday ? '#2563eb' : borderColor}`,
                      background: mutedBg,
                    }}
                  >
                    <div style={{ fontSize: '0.75rem', fontWeight: isToday ? 800 : 600, color: isToday ? '#3b82f6' : headingColor, marginBottom: 4 }}>
                      {dayObj.getDate()}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      {dayEvents.slice(0, 3).map((ev) => (
                        <button
                          key={ev._id}
                          type="button"
                          onClick={() => setSelectedEvent(ev)}
                          style={{
                            textAlign: 'left',
                            fontSize: '0.68rem',
                            padding: '2px 5px',
                            borderRadius: 4,
                            border: 'none',
                            background: isLight ? '#dbeafe' : 'rgba(0,229,255,0.16)',
                            color: isLight ? '#1e3a8a' : '#00e5ff',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            cursor: 'pointer',
                          }}
                          title={`${ev.title} (${ev.type})`}
                        >
                          {ev.title}
                        </button>
                      ))}
                      {dayEvents.length > 3 && (
                        <span style={{ fontSize: '0.65rem', color: subColor }}>+{dayEvents.length - 3} more</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : viewMode === 'week' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.5rem' }}>
          {weekDays.map((dayObj) => {
            const key = sameUtcDateKey(dayObj);
            const dayEvents = eventsByDay.get(key) || [];
            return (
              <div key={key} style={{ border: `1px solid ${borderColor}`, borderRadius: 8, padding: '0.65rem', background: mutedBg }}>
                <div style={{ fontWeight: 700, fontSize: '0.82rem', color: headingColor, marginBottom: '0.45rem' }}>
                  {dayObj.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' })}
                </div>
                {dayEvents.length === 0 ? (
                  <div style={{ fontSize: '0.75rem', color: subColor }}>No events</div>
                ) : (
                  dayEvents.map((ev) => (
                    <button
                      key={ev._id}
                      type="button"
                      onClick={() => setSelectedEvent(ev)}
                      style={{
                        display: 'block',
                        width: '100%',
                        textAlign: 'left',
                        marginBottom: 4,
                        padding: '0.35rem 0.5rem',
                        borderRadius: 6,
                        border: 'none',
                        background: isLight ? '#dbeafe' : 'rgba(0,229,255,0.14)',
                        color: isLight ? '#1e3a8a' : '#00e5ff',
                        fontSize: '0.76rem',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ fontWeight: 600 }}>{ev.title}</div>
                      <div style={{ fontSize: '0.68rem', opacity: 0.85 }}>{ev.type}</div>
                    </button>
                  ))
                )}
              </div>
            );
          })}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ padding: '1.5rem', textAlign: 'center', color: subColor }}>No calendar entries published for this filter yet.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {filtered.map((ev) => (
            <div
              key={ev._id}
              onClick={() => setSelectedEvent(ev)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                flexWrap: 'wrap',
                padding: '0.75rem 1rem',
                borderRadius: 8,
                border: `1px solid ${borderColor}`,
                background: mutedBg,
                cursor: 'pointer',
              }}
            >
              <div style={{ minWidth: 125, fontWeight: 700, fontSize: '0.84rem', color: headingColor, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <FiCalendar size={14} /> {new Date(ev.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </div>
              <span className={isLight ? 'site-badge' : 'badge badge-cyan'}>{ev.type}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: headingColor, fontSize: '0.9rem' }}>{ev.title}</div>
                {ev.description && <div style={{ fontSize: '0.8rem', color: subColor }}>{ev.description}</div>}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedEvent && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 130, background: 'rgba(0,0,0,0.65)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem',
          }}
          onClick={() => setSelectedEvent(null)}
        >
          <div
            style={{
              background: isLight ? '#ffffff' : '#0d1529',
              color: headingColor,
              border: `1px solid ${borderColor}`,
              borderRadius: 12,
              maxWidth: 460,
              width: '100%',
              padding: '1.25rem',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span className={isLight ? 'site-badge' : 'badge badge-cyan'}>{selectedEvent.type}</span>
              <button type="button" onClick={() => setSelectedEvent(null)} style={{ background: 'none', border: 'none', color: subColor, cursor: 'pointer' }}>
                <FiX size={18} />
              </button>
            </div>
            <h4 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.4rem' }}>{selectedEvent.title}</h4>
            <p style={{ fontSize: '0.84rem', color: subColor, marginBottom: '0.75rem' }}>
              Date: {new Date(selectedEvent.date).toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
              {selectedEvent.endDate ? ` – ${new Date(selectedEvent.endDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}` : ''}
            </p>
            <p style={{ fontSize: '0.9rem', lineHeight: 1.6 }}>
              {selectedEvent.description || 'Official school calendar schedule entry.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { FiCalendar, FiChevronLeft, FiChevronRight, FiList, FiGrid } from 'react-icons/fi';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function InteractiveCalendarView({
  entries = [],
  dark = true,
  types = [],
}) {
  const today = new Date();
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [viewMode, setViewMode] = useState('month'); // 'month' | 'week'
  const [typeFilter, setTypeFilter] = useState('');
  const [selectedDay, setSelectedDay] = useState(null);

  const filtered = useMemo(
    () => (typeFilter ? entries.filter((e) => e.type === typeFilter) : entries),
    [entries, typeFilter]
  );

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = useMemo(() => {
    const arr = [];
    for (let i = 0; i < firstDayOfWeek; i += 1) arr.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) arr.push(d);
    return arr;
  }, [firstDayOfWeek, daysInMonth]);

  const eventsByDay = useMemo(() => {
    const map = {};
    for (const ev of filtered) {
      if (!ev.date) continue;
      const d = new Date(ev.date);
      if (d.getUTCFullYear() === year && d.getUTCMonth() === month) {
        const dayNum = d.getUTCDate();
        if (!map[dayNum]) map[dayNum] = [];
        map[dayNum].push(ev);
      }
    }
    return map;
  }, [filtered, year, month]);

  const monthList = useMemo(
    () =>
      filtered
        .filter((ev) => {
          if (!ev.date) return false;
          const d = new Date(ev.date);
          return d.getUTCFullYear() === year && d.getUTCMonth() === month;
        })
        .sort((a, b) => new Date(a.date) - new Date(b.date)),
    [filtered, year, month]
  );

  const availableTypes = useMemo(() => {
    if (types.length > 0) return types;
    return Array.from(new Set(entries.map((e) => e.type).filter(Boolean)));
  }, [entries, types]);

  const shiftMonth = (delta) => {
    setSelectedDay(null);
    setCursor(new Date(year, month + delta, 1));
  };

  const bgCard = dark ? 'card' : 'site-card';
  const textMain = dark ? '#f1f5f9' : '#0f172a';
  const textSub = dark ? '#94a3b8' : '#475569';
  const borderCol = dark ? 'rgba(255,255,255,0.08)' : '#e2e8f0';
  const pillActive = dark ? 'filter-chip active' : 'site-chip active';
  const pillBase = dark ? 'filter-chip' : 'site-chip';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className={bgCard} style={{ padding: '1rem 1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button type="button" className={pillBase} onClick={() => shiftMonth(-1)} aria-label="Previous month">
              <FiChevronLeft />
            </button>
            <h3 style={{ fontWeight: 700, fontSize: '1.1rem', color: textMain, minWidth: 160, textAlign: 'center' }}>
              {MONTH_NAMES[month]} {year}
            </h3>
            <button type="button" className={pillBase} onClick={() => shiftMonth(1)} aria-label="Next month">
              <FiChevronRight />
            </button>
            <button
              type="button"
              className={pillBase}
              onClick={() => {
                setSelectedDay(null);
                setCursor(new Date(today.getFullYear(), today.getMonth(), 1));
              }}
            >
              Today
            </button>
          </div>

          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            <button type="button" className={viewMode === 'month' ? pillActive : pillBase} onClick={() => setViewMode('month')}>
              <FiGrid size={13} /> Month Grid
            </button>
            <button type="button" className={viewMode === 'week' ? pillActive : pillBase} onClick={() => setViewMode('week')}>
              <FiList size={13} /> List / Agenda
            </button>
          </div>
        </div>

        {availableTypes.length > 0 && (
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.85rem' }}>
            <button type="button" className={!typeFilter ? pillActive : pillBase} onClick={() => setTypeFilter('')}>
              All ({entries.length})
            </button>
            {availableTypes.map((t) => (
              <button
                key={t}
                type="button"
                className={typeFilter === t ? pillActive : pillBase}
                onClick={() => setTypeFilter(t)}
              >
                {t}
              </button>
            ))}
          </div>
        )}
      </div>

      {viewMode === 'month' ? (
        <div className={bgCard} style={{ padding: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '0.35rem', marginBottom: '0.4rem' }}>
            {WEEKDAYS.map((w) => (
              <div key={w} style={{ textAlign: 'center', fontSize: '0.72rem', fontWeight: 700, color: textSub, padding: '0.25rem' }}>
                {w}
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '0.35rem' }}>
            {cells.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} style={{ minHeight: 74, borderRadius: 8 }} />;
              const dayEvents = eventsByDay[day] || [];
              const isSelected = selectedDay === day;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day === selectedDay ? null : day)}
                  style={{
                    minHeight: 74,
                    padding: '0.4rem',
                    borderRadius: 8,
                    border: `1px solid ${isSelected ? '#2563eb' : borderCol}`,
                    background: dayEvents.length > 0
                      ? (dark ? 'rgba(0,229,255,0.06)' : '#eff6ff')
                      : 'transparent',
                    textAlign: 'left',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.2rem',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: textMain }}>{day}</span>
                  {dayEvents.slice(0, 2).map((ev) => (
                    <span
                      key={ev._id || ev.title}
                      style={{
                        fontSize: '0.67rem',
                        lineHeight: 1.2,
                        padding: '2px 4px',
                        borderRadius: 4,
                        background: dark ? 'rgba(124,58,237,0.3)' : '#dbeafe',
                        color: dark ? '#e2e8f0' : '#1e40af',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        width: '100%',
                      }}
                    >
                      {ev.title}
                    </span>
                  ))}
                  {dayEvents.length > 2 && (
                    <span style={{ fontSize: '0.65rem', color: textSub }}>+{dayEvents.length - 2} more</span>
                  )}
                </button>
              );
            })}
          </div>
          {selectedDay && (
            <div style={{ marginTop: '1rem', paddingTop: '0.85rem', borderTop: `1px solid ${borderCol}` }}>
              <div style={{ fontWeight: 700, color: textMain, marginBottom: '0.5rem' }}>
                Events on {MONTH_NAMES[month]} {selectedDay}, {year}
              </div>
              {(eventsByDay[selectedDay] || []).length === 0 ? (
                <p style={{ fontSize: '0.85rem', color: textSub }}>No scheduled school events on this date.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {eventsByDay[selectedDay].map((ev) => (
                    <div key={ev._id || ev.title} style={{ padding: '0.6rem 0.8rem', borderRadius: 8, border: `1px solid ${borderCol}` }}>
                      <strong style={{ color: textMain }}>{ev.title}</strong>{' '}
                      <span style={{ fontSize: '0.75rem', color: textSub }}>({ev.type})</span>
                      {ev.description && <p style={{ fontSize: '0.84rem', color: textSub, marginTop: '0.2rem' }}>{ev.description}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {monthList.length === 0 ? (
            <div className={bgCard} style={{ padding: '1.5rem', color: textSub, textAlign: 'center' }}>
              No published events in {MONTH_NAMES[month]} {year}.
            </div>
          ) : (
            monthList.map((ev) => (
              <div key={ev._id} className={bgCard} style={{ padding: '1rem 1.25rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ minWidth: 130, fontWeight: 700, color: textMain, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <FiCalendar size={14} />
                  {new Date(ev.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })}
                </div>
                <span className={dark ? 'badge badge-purple' : 'site-badge'}>{ev.type}</span>
                <div style={{ flex: 1 }}>
                  <strong style={{ color: textMain }}>{ev.title}</strong>
                  {ev.description && <p style={{ fontSize: '0.85rem', color: textSub }}>{ev.description}</p>}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

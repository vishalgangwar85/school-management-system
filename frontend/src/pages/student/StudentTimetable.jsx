import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiClock } from 'react-icons/fi';
import api from '../../utils/api';

const DAY_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function StudentTimetable() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await api.get('/student/timetable');
        const list = (data?.data || []).slice().sort(
          (a, b) => DAY_ORDER.indexOf(a.dayOfWeek) - DAY_ORDER.indexOf(b.dayOfWeek)
        );
        if (active) setEntries(list);
      } catch (err) {
        if (active) toast.error(err.response?.data?.message || 'Failed to load timetable');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title-row">
            <FiClock className="text-cyan" size={20} />
            <h1 className="page-title">Weekly Class Timetable</h1>
          </div>
          <p className="page-sub">Your daily classroom schedule organized by period.</p>
        </div>
      </div>

      {loading ? (
        <div className="card" style={{ padding: '1.5rem' }}><div className="skeleton-line" /></div>
      ) : entries.length === 0 ? (
        <div className="card empty">
          <div className="empty-title">Timetable not published yet</div>
          <div className="empty-sub">Your class timetable will appear here once configured by Administration.</div>
        </div>
      ) : (
        <div className="grid-1" style={{ gap: '1.25rem' }}>
          {entries.map((dayEntry) => (
            <div key={dayEntry._id} className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <h3 className="font-display font-semibold text-lg text-white">{dayEntry.dayOfWeek}</h3>
                {dayEntry.class && (
                  <span className="badge badge-cyan">
                    {dayEntry.class.name} ({dayEntry.class.grade}-{dayEntry.class.section})
                  </span>
                )}
              </div>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Period</th>
                      <th>Time</th>
                      <th>Subject</th>
                      <th>Faculty</th>
                      <th>Room</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(dayEntry.periods || []).map((p, idx) => (
                      <tr key={idx}>
                        <td className="font-mono text-cyan">#{p.periodNumber}</td>
                        <td>{p.time}</td>
                        <td className="font-medium text-white">{p.subject}</td>
                        <td>{p.teacherName || '—'}</td>
                        <td>{p.room || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

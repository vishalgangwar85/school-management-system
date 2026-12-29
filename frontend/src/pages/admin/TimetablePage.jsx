import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiCalendar, FiPlus, FiSave, FiTrash2 } from 'react-icons/fi';
import api from '../../utils/api';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const emptyPeriod = (idx = 1) => ({
  periodNumber: idx,
  time: '',
  subject: '',
  teacherName: '',
  room: '',
});

export default function TimetablePage() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [timetables, setTimetables] = useState([]);
  const [periods, setPeriods] = useState([emptyPeriod(1)]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadClasses = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/classes');
      const list = data?.data || [];
      setClasses(list);
      if (list.length > 0) {
        setSelectedClass((prev) => prev || list[0]._id);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load classes');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadTimetables = useCallback(async (classId) => {
    if (!classId) return;
    try {
      const { data } = await api.get('/admin/website/timetable', { params: { classId } });
      setTimetables(data?.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load timetable');
    }
  }, []);

  useEffect(() => {
    loadClasses();
  }, [loadClasses]);

  useEffect(() => {
    if (selectedClass) {
      loadTimetables(selectedClass);
    }
  }, [selectedClass, loadTimetables]);

  useEffect(() => {
    const existing = timetables.find((t) => t.dayOfWeek === selectedDay);
    if (existing && Array.isArray(existing.periods) && existing.periods.length > 0) {
      setPeriods(
        existing.periods.map((p, idx) => ({
          periodNumber: p.periodNumber ?? idx + 1,
          time: p.time || '',
          subject: p.subject || '',
          teacherName: p.teacherName || '',
          room: p.room || '',
        }))
      );
    } else {
      setPeriods([emptyPeriod(1)]);
    }
  }, [timetables, selectedDay]);

  const updatePeriod = (index, field, value) => {
    setPeriods((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  const addPeriod = () => {
    setPeriods((prev) => [...prev, emptyPeriod(prev.length + 1)]);
  };

  const removePeriod = (index) => {
    setPeriods((prev) =>
      prev
        .filter((_, i) => i !== index)
        .map((row, i) => ({ ...row, periodNumber: i + 1 }))
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selectedClass) {
      toast.error('Please select a class');
      return;
    }
    const cleanPeriods = periods
      .filter((p) => p.subject.trim() && p.time.trim())
      .map((p, idx) => ({
        periodNumber: Number(p.periodNumber) || idx + 1,
        time: p.time.trim(),
        subject: p.subject.trim(),
        teacherName: p.teacherName.trim(),
        room: p.room.trim(),
      }));

    if (cleanPeriods.length === 0) {
      toast.error('Enter at least one period with time and subject');
      return;
    }

    setSaving(true);
    try {
      await api.post('/admin/website/timetable', {
        classId: selectedClass,
        dayOfWeek: selectedDay,
        periods: cleanPeriods,
      });
      toast.success(`${selectedDay} timetable saved`);
      await loadTimetables(selectedClass);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save timetable');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDay = async (entryId) => {
    try {
      await api.delete(`/admin/website/timetable/${entryId}`);
      toast.success('Day schedule cleared');
      await loadTimetables(selectedClass);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const activeDayEntry = timetables.find((t) => t.dayOfWeek === selectedDay);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title-row">
            <FiCalendar className="text-cyan" size={20} />
            <h1 className="page-title">Class Timetable Management</h1>
          </div>
          <p className="page-sub">Configure daily schedules displayed inside each Student Portal.</p>
        </div>
      </div>

      {loading ? (
        <div className="card" style={{ padding: '1.5rem' }}>
          <div className="skeleton-line" />
        </div>
      ) : classes.length === 0 ? (
        <div className="card empty">
          <div className="empty-title">No classes found</div>
          <div className="empty-sub">Create classes in the Classes module before setting up timetables.</div>
        </div>
      ) : (
        <div className="grid-1" style={{ gap: '1.25rem' }}>
          <div className="card" style={{ padding: '1.25rem' }}>
            <div className="form-grid" style={{ alignItems: 'end' }}>
              <div className="field" style={{ marginBottom: 0 }}>
                <label className="field-label">Select Class</label>
                <select
                  className="input"
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                >
                  {classes.map((cls) => (
                    <option key={cls._id} value={cls._id}>
                      {cls.name} ({cls.grade}-{cls.section})
                    </option>
                  ))}
                </select>
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label className="field-label">Day of Week</label>
                <div className="filter-row" style={{ marginBottom: 0 }}>
                  {DAYS.map((day) => {
                    const hasData = timetables.some((t) => t.dayOfWeek === day);
                    return (
                      <button
                        key={day}
                        type="button"
                        className={`filter-chip ${selectedDay === day ? 'active' : ''}`}
                        onClick={() => setSelectedDay(day)}
                      >
                        {day.slice(0, 3)} {hasData ? '•' : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSave} className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h2 className="font-display font-semibold text-lg text-white">
                {selectedDay} Schedule
              </h2>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="button" className="btn btn-ghost btn-sm" onClick={addPeriod}>
                  <FiPlus /> Add Period
                </button>
                {activeDayEntry && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDeleteDay(activeDayEntry._id)}
                  >
                    <FiTrash2 /> Clear Day
                  </button>
                )}
              </div>
            </div>

            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th style={{ width: 80 }}>Period</th>
                    <th>Time</th>
                    <th>Subject</th>
                    <th>Teacher Name</th>
                    <th>Room</th>
                    <th style={{ width: 60 }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {periods.map((row, idx) => (
                    <tr key={idx}>
                      <td>
                        <input
                          type="number"
                          min={1}
                          className="input"
                          value={row.periodNumber}
                          onChange={(e) => updatePeriod(idx, 'periodNumber', e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          className="input"
                          placeholder="08:30 - 09:15"
                          value={row.time}
                          onChange={(e) => updatePeriod(idx, 'time', e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          className="input"
                          placeholder="Mathematics"
                          value={row.subject}
                          onChange={(e) => updatePeriod(idx, 'subject', e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          className="input"
                          placeholder="Faculty name"
                          value={row.teacherName}
                          onChange={(e) => updatePeriod(idx, 'teacherName', e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          className="input"
                          placeholder="Room 101"
                          value={row.room}
                          onChange={(e) => updatePeriod(idx, 'room', e.target.value)}
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-icon btn-icon-red"
                          onClick={() => removePeriod(idx)}
                          disabled={periods.length <= 1}
                          title="Remove period"
                        >
                          <FiTrash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <FiSave /> {saving ? 'Saving...' : `Save ${selectedDay} Schedule`}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

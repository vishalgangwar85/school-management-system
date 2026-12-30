import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiEdit2, FiGlobe, FiPlus, FiRefreshCw, FiTrash2 } from 'react-icons/fi';
import api from '../../utils/api';
import {
  CmsModal,
  MediaUploadInput,
  formatDateInput,
  formatDisplayDate,
} from '../../components/admin/WebsiteCmsHelpers';
import {
  EnquiriesTab,
  SchoolInfoTab,
  WebsiteSettingsTab,
} from '../../components/admin/WebsiteCmsSections';

const TABS = [
  { id: 'schoolInfo', label: 'School Info & Leadership' },
  { id: 'settings', label: 'Settings & Pages' },
  { id: 'banners', label: 'Hero Banners' },
  { id: 'faculty', label: 'Faculty' },
  { id: 'activities', label: 'Activities & Events' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'notices', label: 'Notices & Downloads' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'enquiries', label: 'Enquiries' },
];

const ACTIVITY_CATEGORIES = [
  'Annual Function', 'Sports Day', 'Independence Day', 'Republic Day',
  'Science Exhibition', 'Cultural Activities', 'Art and Craft', 'Dance and Music',
  'Yoga', 'Educational Trips', 'Competitions', 'Celebrations', 'Student Achievements',
];

const NOTICE_CATEGORIES = ['School Notice', 'Examination', 'Holiday', 'Event', 'Admission', 'Circular'];
const DOWNLOAD_CATEGORIES = ['Admission Form', 'Circular', 'Syllabus', 'Calendar', 'Prospectus', 'Holiday List', 'Guidelines', 'Other'];
const CALENDAR_TYPES = [
  'School Opening', 'School Closing', 'Holiday', 'National Holiday', 'School Event',
  'Examination', 'Unit Test', 'Half-Yearly Exam', 'Annual Exam', 'PTM',
  'Admission Date', 'Result Declaration', 'Sports Day', 'Cultural Program', 'Activity', 'Academic',
];
const CALENDAR_AUDIENCES = [
  { value: 'all', label: 'Public & Portals' },
  { value: 'portal', label: 'Internal Portals Only' },
  { value: 'students', label: 'Students Only' },
  { value: 'teachers', label: 'Teachers Only' },
  { value: 'staff', label: 'Faculty & Staff Only' },
];

export default function WebsiteManagementPage() {
  const [activeTab, setActiveTab] = useState('schoolInfo');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [schoolInfo, setSchoolInfo] = useState(null);
  const [settings, setSettings] = useState(null);
  const [banners, setBanners] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [activities, setActivities] = useState([]);
  const [events, setEvents] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [galleryItems, setGalleryItems] = useState([]);
  const [notices, setNotices] = useState([]);
  const [downloads, setDownloads] = useState([]);
  const [calendar, setCalendar] = useState([]);
  const [admissions, setAdmissions] = useState([]);
  const [contacts, setContacts] = useState([]);

  // Single active modal state: { kind: 'banner'|'faculty'|'activity'|'event'|'album'|'gallery'|'notice'|'download'|'calendar', mode: 'create'|'edit', data: {...} }
  const [modal, setModal] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [
        infoRes, setRes, banRes, facRes, actRes, evtRes,
        galRes, notRes, dlRes, calRes, admRes, conRes,
      ] = await Promise.all([
        api.get('/admin/website/school-info'),
        api.get('/admin/website/settings'),
        api.get('/admin/website/banners'),
        api.get('/admin/website/faculty'),
        api.get('/admin/website/activities'),
        api.get('/admin/website/events'),
        api.get('/admin/website/gallery'),
        api.get('/admin/website/notices'),
        api.get('/admin/website/downloads'),
        api.get('/admin/website/calendar'),
        api.get('/admin/website/admissions'),
        api.get('/admin/website/contacts'),
      ]);

      setSchoolInfo(infoRes.data?.data || {});
      setSettings(setRes.data?.data || {});
      setBanners(banRes.data?.data || []);
      setFaculty(facRes.data?.data || []);
      setActivities(actRes.data?.data || []);
      setEvents(evtRes.data?.data || []);
      setAlbums(galRes.data?.data?.albums || []);
      setGalleryItems(galRes.data?.data?.items || []);
      setNotices(notRes.data?.data || []);
      setDownloads(dlRes.data?.data || []);
      setCalendar(calRes.data?.data || []);
      setAdmissions(admRes.data?.data || []);
      setContacts(conRes.data?.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load website CMS data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const setModalField = (field, value) => {
    setModal((prev) => (prev ? { ...prev, data: { ...prev.data, [field]: value } } : null));
  };

  const openCreate = (kind) => {
    const defaults = {
      banner: { title: '', subtitle: '', imageUrl: '/images/library-hall.jpg', ctaText: 'Apply Now', ctaLink: '/admissions', order: 0, isActive: true },
      faculty: { name: '', designation: '', department: 'Academics', category: 'teaching', qualification: '', experience: '', bio: '', photoUrl: '', order: 0, isPublished: true },
      activity: { title: '', category: ACTIVITY_CATEGORIES[0], summary: '', description: '', eventDate: formatDateInput(new Date()), coverImageUrl: '/images/stem-lab.jpg', videoUrl: '', galleryImages: [], highlights: [], isFeatured: false, isPublished: true },
      event: { title: '', category: 'School Event', eventDate: formatDateInput(new Date()), endDate: '', time: '', venue: 'School Campus', description: '', imageUrl: '', videoUrl: '', isUpcoming: true, isPublished: true },
      album: { title: '', category: 'Campus Life', description: '', coverImageUrl: '/images/sports-campus.jpg', eventDate: formatDateInput(new Date()), isPublished: true },
      gallery: { album: '', title: '', mediaType: 'image', category: 'Campus Life', url: '/images/sports-campus.jpg', thumbnailUrl: '', caption: '', eventDate: formatDateInput(new Date()), order: 0, isPublished: true },
      notice: { title: '', content: '', category: 'School Notice', audience: 'all', publishDate: formatDateInput(new Date()), expiryDate: '', attachmentUrl: '', attachmentName: '', isPinned: false, isPublished: true },
      download: { title: '', category: 'Circular', description: '', fileUrl: '', fileName: '', fileSize: '', academicYear: '', isPublished: true },
      calendar: { title: '', date: formatDateInput(new Date()), endDate: '', type: 'Academic', audience: 'all', description: '', isPublished: true },
    };
    setModal({ kind, mode: 'create', data: defaults[kind] });
  };

  const openEdit = (kind, item) => {
    const data = { ...item };
    if (data.eventDate) data.eventDate = formatDateInput(data.eventDate);
    if (data.endDate) data.endDate = formatDateInput(data.endDate);
    if (data.publishDate) data.publishDate = formatDateInput(data.publishDate);
    if (data.expiryDate) data.expiryDate = formatDateInput(data.expiryDate);
    if (data.date) data.date = formatDateInput(data.date);
    if (kind === 'gallery' && data.album && typeof data.album === 'object') {
      data.album = data.album._id || '';
    }
    setModal({ kind, mode: 'edit', id: item._id, data });
  };

  const getCrudEndpoint = (kind, id = null) => {
    const map = {
      banner: '/admin/website/banners',
      faculty: '/admin/website/faculty',
      activity: '/admin/website/activities',
      event: '/admin/website/events',
      album: '/admin/website/albums',
      gallery: '/admin/website/gallery',
      notice: '/admin/website/notices',
      download: '/admin/website/downloads',
      calendar: '/admin/website/calendar',
    };
    return id ? `${map[kind]}/${id}` : map[kind];
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    if (!modal) return;
    setSaving(true);
    try {
      const url = getCrudEndpoint(modal.kind, modal.mode === 'edit' ? modal.id : null);
      if (modal.mode === 'edit') {
        await api.put(url, modal.data);
        toast.success('Item updated');
      } else {
        await api.post(url, modal.data);
        toast.success('Item created');
      }
      setModal(null);
      await fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (kind, id) => {
    try {
      await api.delete(getCrudEndpoint(kind, id));
      toast.success('Deleted');
      await fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title-row">
            <FiGlobe className="text-cyan" size={20} />
            <h1 className="page-title">Website Management CMS</h1>
          </div>
          <p className="page-sub">
            Manage public website content, media uploads, faculty profiles, notices, and admission enquiries.
          </p>
        </div>
        <div className="page-actions">
          <a href="/" target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
            View Live Website
          </a>
          <button type="button" className="btn btn-ghost btn-sm" onClick={fetchAll} disabled={loading}>
            <FiRefreshCw /> Refresh
          </button>
        </div>
      </div>

      <div style={{ overflowX: 'auto', marginBottom: '1rem' }}>
        <div className="tabs" style={{ marginBottom: 0 }}>
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`tab-btn ${activeTab === t.id ? 'active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="card" style={{ padding: '1.5rem' }}>
          <div className="skeleton-line" style={{ marginBottom: '0.75rem' }} />
          <div className="skeleton-line" />
        </div>
      ) : (
        <>
          {activeTab === 'schoolInfo' && (
            <SchoolInfoTab schoolInfo={schoolInfo} onSaved={(updated) => setSchoolInfo(updated)} />
          )}

          {activeTab === 'settings' && (
            <WebsiteSettingsTab settings={settings} onSaved={(updated) => setSettings(updated)} />
          )}

          {activeTab === 'banners' && (
            <div className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h3 className="font-display font-semibold text-lg text-white">Homepage Hero Banners ({banners.length})</h3>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => openCreate('banner')}>
                  <FiPlus /> Add Banner
                </button>
              </div>
              {banners.length === 0 ? (
                <div className="empty"><div className="empty-title">No custom banners yet</div></div>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>Title</th><th>CTA</th><th>Order</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                      {banners.map((b) => (
                        <tr key={b._id}>
                          <td><div className="font-medium text-white">{b.title}</div><div className="text-xs text-slate-400">{b.subtitle}</div></td>
                          <td className="text-xs">{b.ctaText} → {b.ctaLink}</td>
                          <td>{b.order}</td>
                          <td><span className={`badge ${b.isActive ? 'badge-green' : 'badge-amber'}`}>{b.isActive ? 'Active' : 'Hidden'}</span></td>
                          <td>
                            <button type="button" className="btn-icon btn-icon-cyan" onClick={() => openEdit('banner', b)}><FiEdit2 size={15} /></button>
                            <button type="button" className="btn-icon btn-icon-red" onClick={() => handleDelete('banner', b._id)}><FiTrash2 size={15} /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'faculty' && (
            <div className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h3 className="font-display font-semibold text-lg text-white">Faculty & Staff Profiles ({faculty.length})</h3>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => openCreate('faculty')}>
                  <FiPlus /> Add Faculty
                </button>
              </div>
              {faculty.length === 0 ? (
                <div className="empty"><div className="empty-title">No faculty profiles added yet</div></div>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>Name</th><th>Role & Dept</th><th>Qualification</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                      {faculty.map((f) => (
                        <tr key={f._id}>
                          <td className="font-medium text-white">{f.name}</td>
                          <td><div>{f.designation}</div><div className="text-xs text-slate-400">{f.department} ({f.category})</div></td>
                          <td>{f.qualification || '—'}</td>
                          <td><span className={`badge ${f.isPublished ? 'badge-green' : 'badge-amber'}`}>{f.isPublished ? 'Published' : 'Draft'}</span></td>
                          <td>
                            <button type="button" className="btn-icon btn-icon-cyan" onClick={() => openEdit('faculty', f)}><FiEdit2 size={15} /></button>
                            <button type="button" className="btn-icon btn-icon-red" onClick={() => handleDelete('faculty', f._id)}><FiTrash2 size={15} /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'activities' && (
            <div className="grid-1" style={{ gap: '1.25rem' }}>
              <div className="card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <h3 className="font-display font-semibold text-lg text-white">School Activities & Celebrations ({activities.length})</h3>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => openCreate('activity')}>
                    <FiPlus /> Add Activity
                  </button>
                </div>
                {activities.length === 0 ? (
                  <div className="empty"><div className="empty-title">No activities published yet</div></div>
                ) : (
                  <div className="table-wrap">
                    <table className="table">
                      <thead><tr><th>Title</th><th>Category</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
                      <tbody>
                        {activities.map((a) => (
                          <tr key={a._id}>
                            <td className="font-medium text-white">{a.title}</td>
                            <td><span className="badge badge-cyan">{a.category}</span></td>
                            <td>{formatDisplayDate(a.eventDate)}</td>
                            <td><span className={`badge ${a.isPublished ? 'badge-green' : 'badge-amber'}`}>{a.isPublished ? 'Published' : 'Hidden'}</span></td>
                            <td>
                              <button type="button" className="btn-icon btn-icon-cyan" onClick={() => openEdit('activity', a)}><FiEdit2 size={15} /></button>
                              <button type="button" className="btn-icon btn-icon-red" onClick={() => handleDelete('activity', a._id)}><FiTrash2 size={15} /></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <h3 className="font-display font-semibold text-lg text-white">Campus Events ({events.length})</h3>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => openCreate('event')}>
                    <FiPlus /> Add Event
                  </button>
                </div>
                {events.length === 0 ? (
                  <div className="empty"><div className="empty-title">No events scheduled yet</div></div>
                ) : (
                  <div className="table-wrap">
                    <table className="table">
                      <thead><tr><th>Title</th><th>Venue</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
                      <tbody>
                        {events.map((ev) => (
                          <tr key={ev._id}>
                            <td className="font-medium text-white">{ev.title}</td>
                            <td>{ev.venue || '—'}</td>
                            <td>{formatDisplayDate(ev.eventDate)}</td>
                            <td><span className={`badge ${ev.isPublished ? 'badge-green' : 'badge-amber'}`}>{ev.isUpcoming ? 'Upcoming' : 'Archive'}</span></td>
                            <td>
                              <button type="button" className="btn-icon btn-icon-cyan" onClick={() => openEdit('event', ev)}><FiEdit2 size={15} /></button>
                              <button type="button" className="btn-icon btn-icon-red" onClick={() => handleDelete('event', ev._id)}><FiTrash2 size={15} /></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'gallery' && (
            <div className="grid-1" style={{ gap: '1.25rem' }}>
              <div className="card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <h3 className="font-display font-semibold text-lg text-white">Photo & Video Albums ({albums.length})</h3>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => openCreate('album')}>
                    <FiPlus /> New Album
                  </button>
                </div>
                {albums.length === 0 ? (
                  <div className="empty"><div className="empty-title">No albums yet</div></div>
                ) : (
                  <div className="table-wrap">
                    <table className="table">
                      <thead><tr><th>Album Title</th><th>Category</th><th>Date</th><th>Actions</th></tr></thead>
                      <tbody>
                        {albums.map((al) => (
                          <tr key={al._id}>
                            <td className="font-medium text-white">{al.title}</td>
                            <td>{al.category}</td>
                            <td>{formatDisplayDate(al.eventDate)}</td>
                            <td>
                              <button type="button" className="btn-icon btn-icon-red" onClick={() => handleDelete('album', al._id)}><FiTrash2 size={15} /></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <h3 className="font-display font-semibold text-lg text-white">Gallery Images & Videos ({galleryItems.length})</h3>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => openCreate('gallery')}>
                    <FiPlus /> Add Media Item
                  </button>
                </div>
                {galleryItems.length === 0 ? (
                  <div className="empty"><div className="empty-title">No gallery media uploaded yet</div></div>
                ) : (
                  <div className="table-wrap">
                    <table className="table">
                      <thead><tr><th>Title</th><th>Type</th><th>Album / Category</th><th>Status</th><th>Actions</th></tr></thead>
                      <tbody>
                        {galleryItems.map((gi) => (
                          <tr key={gi._id}>
                            <td className="font-medium text-white">{gi.title}</td>
                            <td><span className="badge badge-purple">{gi.mediaType}</span></td>
                            <td>{gi.album?.title || gi.category}</td>
                            <td><span className={`badge ${gi.isPublished ? 'badge-green' : 'badge-amber'}`}>{gi.isPublished ? 'Published' : 'Hidden'}</span></td>
                            <td>
                              <button type="button" className="btn-icon btn-icon-cyan" onClick={() => openEdit('gallery', gi)}><FiEdit2 size={15} /></button>
                              <button type="button" className="btn-icon btn-icon-red" onClick={() => handleDelete('gallery', gi._id)}><FiTrash2 size={15} /></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'notices' && (
            <div className="grid-1" style={{ gap: '1.25rem' }}>
              <div className="card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <h3 className="font-display font-semibold text-lg text-white">Notice Board & Circulars ({notices.length})</h3>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => openCreate('notice')}>
                    <FiPlus /> Publish Notice
                  </button>
                </div>
                {notices.length === 0 ? (
                  <div className="empty"><div className="empty-title">No notices posted yet</div></div>
                ) : (
                  <div className="table-wrap">
                    <table className="table">
                      <thead><tr><th>Title</th><th>Category</th><th>Audience</th><th>Published</th><th>Actions</th></tr></thead>
                      <tbody>
                        {notices.map((n) => (
                          <tr key={n._id}>
                            <td>
                              <div className="font-medium text-white">{n.title} {n.isPinned ? '📌' : ''}</div>
                              <div className="text-xs text-slate-400">{n.attachmentName || ''}</div>
                            </td>
                            <td><span className="badge badge-cyan">{n.category}</span></td>
                            <td className="capitalize">{n.audience}</td>
                            <td>{formatDisplayDate(n.publishDate)}</td>
                            <td>
                              <button type="button" className="btn-icon btn-icon-cyan" onClick={() => openEdit('notice', n)}><FiEdit2 size={15} /></button>
                              <button type="button" className="btn-icon btn-icon-red" onClick={() => handleDelete('notice', n._id)}><FiTrash2 size={15} /></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <h3 className="font-display font-semibold text-lg text-white">Downloadable Forms & Circulars ({downloads.length})</h3>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => openCreate('download')}>
                    <FiPlus /> Add Download
                  </button>
                </div>
                {downloads.length === 0 ? (
                  <div className="empty"><div className="empty-title">No downloads added yet</div></div>
                ) : (
                  <div className="table-wrap">
                    <table className="table">
                      <thead><tr><th>Title</th><th>Category</th><th>Academic Year</th><th>Actions</th></tr></thead>
                      <tbody>
                        {downloads.map((d) => (
                          <tr key={d._id}>
                            <td className="font-medium text-white">{d.title}</td>
                            <td>{d.category}</td>
                            <td>{d.academicYear || '—'}</td>
                            <td>
                              <button type="button" className="btn-icon btn-icon-cyan" onClick={() => openEdit('download', d)}><FiEdit2 size={15} /></button>
                              <button type="button" className="btn-icon btn-icon-red" onClick={() => handleDelete('download', d._id)}><FiTrash2 size={15} /></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'calendar' && (
            <div className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h3 className="font-display font-semibold text-lg text-white">Academic School Calendar ({calendar.length})</h3>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => openCreate('calendar')}>
                  <FiPlus /> Add Calendar Entry
                </button>
              </div>
              {calendar.length === 0 ? (
                <div className="empty"><div className="empty-title">No calendar events added yet</div></div>
              ) : (
                <div className="table-wrap">
                    <table className="table">
                      <thead><tr><th>Title</th><th>Date</th><th>Type</th><th>Audience</th><th>Actions</th></tr></thead>
                      <tbody>
                        {calendar.map((c) => (
                          <tr key={c._id}>
                            <td className="font-medium text-white">{c.title}</td>
                            <td>{formatDisplayDate(c.date)}{c.endDate ? ` → ${formatDisplayDate(c.endDate)}` : ''}</td>
                            <td><span className="badge badge-purple">{c.type}</span></td>
                            <td className="capitalize">{c.audience || 'all'}</td>
                            <td>
                              <button type="button" className="btn-icon btn-icon-cyan" onClick={() => openEdit('calendar', c)}><FiEdit2 size={15} /></button>
                              <button type="button" className="btn-icon btn-icon-red" onClick={() => handleDelete('calendar', c._id)}><FiTrash2 size={15} /></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'enquiries' && (
            <EnquiriesTab admissions={admissions} contacts={contacts} onRefresh={fetchAll} />
          )}
        </>
      )}

      {modal && (
        <CmsModal
          title={`${modal.mode === 'edit' ? 'Edit' : 'Add'} ${modal.kind}`}
          onClose={() => setModal(null)}
        >
          <form onSubmit={handleModalSubmit}>
            {modal.kind === 'banner' && (
              <>
                <div className="field"><label className="field-label">Headline Title *</label><input className="input" required value={modal.data.title} onChange={(e) => setModalField('title', e.target.value)} /></div>
                <div className="field"><label className="field-label">Subtitle</label><input className="input" value={modal.data.subtitle || ''} onChange={(e) => setModalField('subtitle', e.target.value)} /></div>
                <MediaUploadInput label="Banner Image *" value={modal.data.imageUrl} onChange={(u) => setModalField('imageUrl', u)} folder="banners" accept="image/*" />
                <div className="form-grid">
                  <div className="field"><label className="field-label">Button Text</label><input className="input" value={modal.data.ctaText || ''} onChange={(e) => setModalField('ctaText', e.target.value)} /></div>
                  <div className="field"><label className="field-label">Button Link</label><input className="input" value={modal.data.ctaLink || ''} onChange={(e) => setModalField('ctaLink', e.target.value)} /></div>
                </div>
                <div className="form-grid">
                  <div className="field"><label className="field-label">Sort Order</label><input type="number" className="input" value={modal.data.order || 0} onChange={(e) => setModalField('order', e.target.value)} /></div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} className="text-sm text-slate-300">
                    <input type="checkbox" checked={modal.data.isActive !== false} onChange={(e) => setModalField('isActive', e.target.checked)} /> Active Banner
                  </label>
                </div>
              </>
            )}

            {modal.kind === 'faculty' && (
              <>
                <div className="form-grid">
                  <div className="field"><label className="field-label">Full Name *</label><input className="input" required value={modal.data.name} onChange={(e) => setModalField('name', e.target.value)} /></div>
                  <div className="field"><label className="field-label">Designation *</label><input className="input" required value={modal.data.designation} onChange={(e) => setModalField('designation', e.target.value)} /></div>
                  <div className="field"><label className="field-label">Department</label><input className="input" value={modal.data.department || ''} onChange={(e) => setModalField('department', e.target.value)} /></div>
                  <div className="field">
                    <label className="field-label">Category</label>
                    <select className="input" value={modal.data.category || 'teaching'} onChange={(e) => setModalField('category', e.target.value)}>
                      <option value="leadership">Leadership</option>
                      <option value="teaching">Teaching Faculty</option>
                      <option value="administrative">Administrative Staff</option>
                    </select>
                  </div>
                  <div className="field"><label className="field-label">Qualification</label><input className="input" value={modal.data.qualification || ''} onChange={(e) => setModalField('qualification', e.target.value)} /></div>
                  <div className="field"><label className="field-label">Experience</label><input className="input" value={modal.data.experience || ''} onChange={(e) => setModalField('experience', e.target.value)} /></div>
                </div>
                <MediaUploadInput label="Profile Photo" value={modal.data.photoUrl} onChange={(u) => setModalField('photoUrl', u)} folder="faculty" accept="image/*" />
                <div className="field"><label className="field-label">Short Bio</label><textarea className="input" rows={3} value={modal.data.bio || ''} onChange={(e) => setModalField('bio', e.target.value)} /></div>
              </>
            )}

            {modal.kind === 'activity' && (
              <>
                <div className="form-grid">
                  <div className="field"><label className="field-label">Activity Title *</label><input className="input" required value={modal.data.title} onChange={(e) => setModalField('title', e.target.value)} /></div>
                  <div className="field">
                    <label className="field-label">Category *</label>
                    <select className="input" value={modal.data.category} onChange={(e) => setModalField('category', e.target.value)}>
                      {ACTIVITY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="field"><label className="field-label">Event Date</label><input type="date" className="input" value={modal.data.eventDate || ''} onChange={(e) => setModalField('eventDate', e.target.value)} /></div>
                  <div className="field"><label className="field-label">Optional Video URL</label><input className="input" value={modal.data.videoUrl || ''} onChange={(e) => setModalField('videoUrl', e.target.value)} placeholder="YouTube / MP4 link" /></div>
                </div>
                <MediaUploadInput label="Cover Photo" value={modal.data.coverImageUrl} onChange={(u) => setModalField('coverImageUrl', u)} folder="activities" accept="image/*" />
                <div className="field"><label className="field-label">Summary</label><input className="input" value={modal.data.summary || ''} onChange={(e) => setModalField('summary', e.target.value)} /></div>
                <div className="field"><label className="field-label">Full Description *</label><textarea className="input" rows={4} required value={modal.data.description} onChange={(e) => setModalField('description', e.target.value)} /></div>
              </>
            )}

            {modal.kind === 'event' && (
              <>
                <div className="form-grid">
                  <div className="field"><label className="field-label">Event Title *</label><input className="input" required value={modal.data.title} onChange={(e) => setModalField('title', e.target.value)} /></div>
                  <div className="field"><label className="field-label">Event Date *</label><input type="date" className="input" required value={modal.data.eventDate} onChange={(e) => setModalField('eventDate', e.target.value)} /></div>
                  <div className="field"><label className="field-label">Time</label><input className="input" value={modal.data.time || ''} onChange={(e) => setModalField('time', e.target.value)} placeholder="09:00 AM - 01:00 PM" /></div>
                  <div className="field"><label className="field-label">Venue</label><input className="input" value={modal.data.venue || ''} onChange={(e) => setModalField('venue', e.target.value)} /></div>
                </div>
                <MediaUploadInput label="Event Photo" value={modal.data.imageUrl} onChange={(u) => setModalField('imageUrl', u)} folder="events" accept="image/*" />
                <div className="field"><label className="field-label">Description</label><textarea className="input" rows={3} value={modal.data.description || ''} onChange={(e) => setModalField('description', e.target.value)} /></div>
              </>
            )}

            {modal.kind === 'album' && (
              <>
                <div className="form-grid">
                  <div className="field"><label className="field-label">Album Title *</label><input className="input" required value={modal.data.title} onChange={(e) => setModalField('title', e.target.value)} /></div>
                  <div className="field"><label className="field-label">Category</label><input className="input" value={modal.data.category || ''} onChange={(e) => setModalField('category', e.target.value)} /></div>
                </div>
                <MediaUploadInput label="Cover Image" value={modal.data.coverImageUrl} onChange={(u) => setModalField('coverImageUrl', u)} folder="gallery" accept="image/*" />
                <div className="field"><label className="field-label">Description</label><textarea className="input" rows={2} value={modal.data.description || ''} onChange={(e) => setModalField('description', e.target.value)} /></div>
              </>
            )}

            {modal.kind === 'gallery' && (
              <>
                <div className="form-grid">
                  <div className="field"><label className="field-label">Title *</label><input className="input" required value={modal.data.title} onChange={(e) => setModalField('title', e.target.value)} /></div>
                  <div className="field">
                    <label className="field-label">Media Type</label>
                    <select className="input" value={modal.data.mediaType} onChange={(e) => setModalField('mediaType', e.target.value)}>
                      <option value="image">Photo (Image)</option>
                      <option value="video">Video</option>
                    </select>
                  </div>
                  <div className="field">
                    <label className="field-label">Album (Optional)</label>
                    <select className="input" value={modal.data.album || ''} onChange={(e) => setModalField('album', e.target.value)}>
                      <option value="">No specific album</option>
                      {albums.map((a) => <option key={a._id} value={a._id}>{a.title}</option>)}
                    </select>
                  </div>
                  <div className="field"><label className="field-label">Category</label><input className="input" value={modal.data.category || ''} onChange={(e) => setModalField('category', e.target.value)} /></div>
                </div>
                <MediaUploadInput
                  label={modal.data.mediaType === 'video' ? 'Video URL (YouTube or Uploaded MP4) *' : 'Gallery Photo *'}
                  value={modal.data.url}
                  onChange={(u) => setModalField('url', u)}
                  folder="gallery"
                  accept="image/*,video/mp4"
                />
                <div className="field"><label className="field-label">Caption</label><input className="input" value={modal.data.caption || ''} onChange={(e) => setModalField('caption', e.target.value)} /></div>
              </>
            )}

            {modal.kind === 'notice' && (
              <>
                <div className="field"><label className="field-label">Notice Title *</label><input className="input" required value={modal.data.title} onChange={(e) => setModalField('title', e.target.value)} /></div>
                <div className="form-grid">
                  <div className="field">
                    <label className="field-label">Category</label>
                    <select className="input" value={modal.data.category} onChange={(e) => setModalField('category', e.target.value)}>
                      {NOTICE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label className="field-label">Audience</label>
                    <select className="input" value={modal.data.audience} onChange={(e) => setModalField('audience', e.target.value)}>
                      <option value="all">Public & Portals</option>
                      <option value="students">Students Portal</option>
                      <option value="teachers">Teachers Portal</option>
                      <option value="parents">Parents</option>
                    </select>
                  </div>
                  <div className="field"><label className="field-label">Publish Date</label><input type="date" className="input" value={modal.data.publishDate || ''} onChange={(e) => setModalField('publishDate', e.target.value)} /></div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} className="text-sm text-slate-300">
                    <input type="checkbox" checked={Boolean(modal.data.isPinned)} onChange={(e) => setModalField('isPinned', e.target.checked)} /> Pin Notice
                  </label>
                </div>
                <div className="field"><label className="field-label">Notice Content *</label><textarea className="input" rows={4} required value={modal.data.content} onChange={(e) => setModalField('content', e.target.value)} /></div>
                <MediaUploadInput
                  label="Attachment PDF / Image (Optional)"
                  value={modal.data.attachmentUrl}
                  onChange={(u) => setModalField('attachmentUrl', u)}
                  onUploaded={(up) => setModalField('attachmentName', up.originalName || 'Attachment')}
                  folder="notices"
                />
              </>
            )}

            {modal.kind === 'download' && (
              <>
                <div className="form-grid">
                  <div className="field"><label className="field-label">Document Title *</label><input className="input" required value={modal.data.title} onChange={(e) => setModalField('title', e.target.value)} /></div>
                  <div className="field">
                    <label className="field-label">Category</label>
                    <select className="input" value={modal.data.category} onChange={(e) => setModalField('category', e.target.value)}>
                      {DOWNLOAD_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <MediaUploadInput
                  label="Document PDF / File *"
                  value={modal.data.fileUrl}
                  onChange={(u) => setModalField('fileUrl', u)}
                  onUploaded={(up) => {
                    setModalField('fileName', up.originalName || 'Document');
                    setModalField('fileSize', `${Math.max(1, Math.round((up.size || 0) / 1024))} KB`);
                  }}
                  folder="downloads"
                  accept="application/pdf,image/*"
                />
                <div className="form-grid">
                  <div className="field"><label className="field-label">Academic Year</label><input className="input" value={modal.data.academicYear || ''} onChange={(e) => setModalField('academicYear', e.target.value)} /></div>
                  <div className="field"><label className="field-label">Description</label><input className="input" value={modal.data.description || ''} onChange={(e) => setModalField('description', e.target.value)} /></div>
                </div>
              </>
            )}

            {modal.kind === 'calendar' && (
              <>
                <div className="field"><label className="field-label">Calendar Title *</label><input className="input" required value={modal.data.title} onChange={(e) => setModalField('title', e.target.value)} /></div>
                <div className="form-grid">
                  <div className="field"><label className="field-label">Start Date *</label><input type="date" className="input" required value={modal.data.date} onChange={(e) => setModalField('date', e.target.value)} /></div>
                  <div className="field"><label className="field-label">End Date (Optional)</label><input type="date" className="input" value={modal.data.endDate || ''} onChange={(e) => setModalField('endDate', e.target.value)} /></div>
                  <div className="field">
                    <label className="field-label">Entry Type</label>
                    <select className="input" value={modal.data.type} onChange={(e) => setModalField('type', e.target.value)}>
                      {CALENDAR_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label className="field-label">Audience</label>
                    <select className="input" value={modal.data.audience || 'all'} onChange={(e) => setModalField('audience', e.target.value)}>
                      {CALENDAR_AUDIENCES.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
                    </select>
                  </div>
                </div>
                <div className="field"><label className="field-label">Description</label><textarea className="input" rows={2} value={modal.data.description || ''} onChange={(e) => setModalField('description', e.target.value)} /></div>
              </>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </CmsModal>
      )}
    </div>
  );
}

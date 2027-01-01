const { put, del } = require('@vercel/blob');
const SchoolInformation = require('../models/SchoolInformation');
const WebsiteSettings   = require('../models/WebsiteSettings');
const HomepageBanner    = require('../models/HomepageBanner');
const Faculty           = require('../models/Faculty');
const Activity          = require('../models/Activity');
const Event             = require('../models/Event');
const GalleryAlbum      = require('../models/GalleryAlbum');
const GalleryImage      = require('../models/GalleryImage');
const Notice            = require('../models/Notice');
const Download          = require('../models/Download');
const AdmissionEnquiry  = require('../models/AdmissionEnquiry');
const ContactEnquiry    = require('../models/ContactEnquiry');
const SchoolCalendar    = require('../models/SchoolCalendar');
const Timetable         = require('../models/Timetable');

const slugify = (text) =>
  String(text || 'item')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'item';

const uniqueSlug = async (Model, title, excludeId = null) => {
  const base = slugify(title);
  let candidate = base;
  let counter = 1;
  while (true) {
    const query = { slug: candidate };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await Model.findOne(query).select('_id').lean();
    if (!exists) return candidate;
    counter += 1;
    candidate = `${base}-${counter}`;
  }
};

// ── MEDIA / PDF PERSISTENT UPLOAD (VERCEL BLOB) ──────────────────────────
exports.uploadMedia = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file selected for upload' });
    }
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return res.status(503).json({
        success: false,
        message: 'Vercel Blob storage is not configured (BLOB_READ_WRITE_TOKEN missing). You can still paste an external HTTPS URL.',
      });
    }

    const folder = String(req.body?.folder || 'school-media')
      .replace(/[^a-zA-Z0-9/_-]/g, '')
      .replace(/^\/+|\/+$/g, '') || 'school-media';
    const safeName = req.file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    const pathname = `${folder}/${Date.now()}-${safeName}`;

    const blob = await put(pathname, req.file.buffer, {
      access: 'public',
      contentType: req.file.mimetype,
    });

    res.status(201).json({
      success: true,
      data: {
        url: blob.url,
        pathname: blob.pathname,
        contentType: req.file.mimetype,
        size: req.file.size,
        originalName: req.file.originalname,
      },
    });
  } catch (err) {
    next(err);
  }
};

const { isAllowedVercelBlobUrl } = require('../utils/validators');

exports.deleteBlobByUrl = async (req, res, next) => {
  try {
    const { url } = req.body || {};
    if (!url || !process.env.BLOB_READ_WRITE_TOKEN || !isAllowedVercelBlobUrl(url)) {
      return res.status(400).json({ success: false, message: 'Valid blob URL required' });
    }
    await del(url.trim());
    res.json({ success: true, message: 'Stored file deleted' });
  } catch (err) {
    next(err);
  }
};

// ── SCHOOL INFORMATION & SETTINGS ─────────────────────────────────────────
exports.getSchoolInfo = async (req, res, next) => {
  try {
    let info = await SchoolInformation.findOne({ key: 'primary' });
    if (!info) info = await SchoolInformation.create({ key: 'primary' });
    res.json({ success: true, data: info });
  } catch (err) {
    next(err);
  }
};

exports.updateSchoolInfo = async (req, res, next) => {
  try {
    const allowed = [
      'schoolName', 'tagline', 'establishedYear', 'affiliationBoard', 'affiliationNumber',
      'gradesOffered', 'introduction', 'history', 'vision', 'mission', 'coreValues',
      'educationalPhilosophy', 'principalName', 'principalDesignation', 'principalPhotoUrl',
      'principalMessage', 'directorName', 'directorDesignation', 'directorPhotoUrl',
      'directorMessage', 'address', 'phone', 'admissionsPhone', 'email', 'admissionsEmail',
      'officeHours', 'campusStats', 'socialLinks', 'seo',
    ];
    const updates = { key: 'primary' };
    for (const k of allowed) {
      if (req.body?.[k] !== undefined) updates[k] = req.body[k];
    }
    const info = await SchoolInformation.findOneAndUpdate(
      { key: 'primary' },
      { $set: updates },
      { new: true, upsert: true, runValidators: true }
    );
    res.json({ success: true, data: info });
  } catch (err) {
    next(err);
  }
};

exports.getWebsiteSettings = async (req, res, next) => {
  try {
    let settings = await WebsiteSettings.findOne({ key: 'primary' });
    if (!settings) settings = await WebsiteSettings.create({ key: 'primary' });
    res.json({ success: true, data: settings });
  } catch (err) {
    next(err);
  }
};

exports.updateWebsiteSettings = async (req, res, next) => {
  try {
    const allowed = [
      'logoUrl', 'shortName', 'heroHeadline', 'heroSubheadline', 'primaryCtaText',
      'secondaryCtaText', 'footerText', 'sections', 'academicWings',
      'teachingMethodology', 'examinationSystem', 'facilities', 'admissionsInfo',
      'achievements', 'testimonials', 'alumni', 'careers',
    ];
    const updates = { key: 'primary' };
    for (const k of allowed) {
      if (req.body?.[k] !== undefined) updates[k] = req.body[k];
    }
    const settings = await WebsiteSettings.findOneAndUpdate(
      { key: 'primary' },
      { $set: updates },
      { new: true, upsert: true, runValidators: true }
    );
    res.json({ success: true, data: settings });
  } catch (err) {
    next(err);
  }
};

// ── HOMEPAGE BANNERS ──────────────────────────────────────────────────────
exports.getBanners = async (req, res, next) => {
  try {
    const banners = await HomepageBanner.find().sort('order -createdAt');
    res.json({ success: true, data: banners });
  } catch (err) { next(err); }
};

exports.createBanner = async (req, res, next) => {
  try {
    const { title, subtitle, imageUrl, ctaText, ctaLink, order, isActive } = req.body || {};
    if (!title || !imageUrl) {
      return res.status(400).json({ success: false, message: 'Title and imageUrl are required' });
    }
    const banner = await HomepageBanner.create({
      title, subtitle, imageUrl, ctaText, ctaLink,
      order: Number(order) || 0,
      isActive: isActive !== false,
    });
    res.status(201).json({ success: true, data: banner });
  } catch (err) { next(err); }
};

exports.updateBanner = async (req, res, next) => {
  try {
    const { title, subtitle, imageUrl, ctaText, ctaLink, order, isActive } = req.body || {};
    const banner = await HomepageBanner.findByIdAndUpdate(
      req.params.id,
      { title, subtitle, imageUrl, ctaText, ctaLink, order: Number(order) || 0, isActive },
      { new: true, runValidators: true }
    );
    if (!banner) return res.status(404).json({ success: false, message: 'Banner not found' });
    res.json({ success: true, data: banner });
  } catch (err) { next(err); }
};

exports.deleteBanner = async (req, res, next) => {
  try {
    const banner = await HomepageBanner.findByIdAndDelete(req.params.id);
    if (!banner) return res.status(404).json({ success: false, message: 'Banner not found' });
    res.json({ success: true, message: 'Banner deleted' });
  } catch (err) { next(err); }
};

// ── FACULTY ───────────────────────────────────────────────────────────────
exports.getFaculty = async (req, res, next) => {
  try {
    const faculty = await Faculty.find().sort('order name');
    res.json({ success: true, data: faculty });
  } catch (err) { next(err); }
};

exports.createFaculty = async (req, res, next) => {
  try {
    const { name, designation, department, category, qualification, experience, bio, photoUrl, order, isPublished } = req.body || {};
    if (!name || !designation) {
      return res.status(400).json({ success: false, message: 'Name and designation are required' });
    }
    const item = await Faculty.create({
      name, designation, department: department || 'General', category: category || 'teaching',
      qualification, experience, bio, photoUrl,
      order: Number(order) || 0,
      isPublished: isPublished !== false,
    });
    res.status(201).json({ success: true, data: item });
  } catch (err) { next(err); }
};

exports.updateFaculty = async (req, res, next) => {
  try {
    const { name, designation, department, category, qualification, experience, bio, photoUrl, order, isPublished } = req.body || {};
    const item = await Faculty.findByIdAndUpdate(
      req.params.id,
      { name, designation, department, category, qualification, experience, bio, photoUrl, order: Number(order) || 0, isPublished },
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ success: false, message: 'Faculty profile not found' });
    res.json({ success: true, data: item });
  } catch (err) { next(err); }
};

exports.deleteFaculty = async (req, res, next) => {
  try {
    const item = await Faculty.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Faculty profile not found' });
    res.json({ success: true, message: 'Faculty profile deleted' });
  } catch (err) { next(err); }
};

// ── ACTIVITIES ────────────────────────────────────────────────────────────
exports.getActivities = async (req, res, next) => {
  try {
    const activities = await Activity.find().sort('-eventDate -createdAt');
    res.json({ success: true, categories: Activity.CATEGORIES, data: activities });
  } catch (err) { next(err); }
};

exports.createActivity = async (req, res, next) => {
  try {
    const { title, category, summary, description, eventDate, coverImageUrl, galleryImages, videoUrl, highlights, isFeatured, isPublished } = req.body || {};
    if (!title || !category || !description) {
      return res.status(400).json({ success: false, message: 'Title, category, and description are required' });
    }
    const slug = await uniqueSlug(Activity, title);
    const item = await Activity.create({
      title, slug, category, summary, description,
      eventDate: eventDate || new Date(),
      coverImageUrl,
      galleryImages: Array.isArray(galleryImages) ? galleryImages : [],
      videoUrl,
      highlights: Array.isArray(highlights) ? highlights : [],
      isFeatured: Boolean(isFeatured),
      isPublished: isPublished !== false,
    });
    res.status(201).json({ success: true, data: item });
  } catch (err) { next(err); }
};

exports.updateActivity = async (req, res, next) => {
  try {
    const { title, category, summary, description, eventDate, coverImageUrl, galleryImages, videoUrl, highlights, isFeatured, isPublished } = req.body || {};
    const updates = { category, summary, description, eventDate, coverImageUrl, videoUrl, isFeatured, isPublished };
    if (title) {
      updates.title = title;
      updates.slug  = await uniqueSlug(Activity, title, req.params.id);
    }
    if (Array.isArray(galleryImages)) updates.galleryImages = galleryImages;
    if (Array.isArray(highlights))    updates.highlights    = highlights;
    const item = await Activity.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ success: false, message: 'Activity not found' });
    res.json({ success: true, data: item });
  } catch (err) { next(err); }
};

exports.deleteActivity = async (req, res, next) => {
  try {
    const item = await Activity.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Activity not found' });
    res.json({ success: true, message: 'Activity deleted' });
  } catch (err) { next(err); }
};

// ── EVENTS ────────────────────────────────────────────────────────────────
exports.getEvents = async (req, res, next) => {
  try {
    const events = await Event.find().sort('-eventDate');
    res.json({ success: true, data: events });
  } catch (err) { next(err); }
};

exports.createEvent = async (req, res, next) => {
  try {
    const { title, description, eventDate, endDate, time, venue, category, imageUrl, videoUrl, isUpcoming, isPublished } = req.body || {};
    if (!title || !eventDate) {
      return res.status(400).json({ success: false, message: 'Title and eventDate are required' });
    }
    const item = await Event.create({
      title, description, eventDate, endDate: endDate || undefined, time, venue, category,
      imageUrl, videoUrl, isUpcoming: isUpcoming !== false, isPublished: isPublished !== false,
    });
    res.status(201).json({ success: true, data: item });
  } catch (err) { next(err); }
};

exports.updateEvent = async (req, res, next) => {
  try {
    const { title, description, eventDate, endDate, time, venue, category, imageUrl, videoUrl, isUpcoming, isPublished } = req.body || {};
    const item = await Event.findByIdAndUpdate(
      req.params.id,
      { title, description, eventDate, endDate: endDate || undefined, time, venue, category, imageUrl, videoUrl, isUpcoming, isPublished },
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, data: item });
  } catch (err) { next(err); }
};

exports.deleteEvent = async (req, res, next) => {
  try {
    const item = await Event.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, message: 'Event deleted' });
  } catch (err) { next(err); }
};

// ── GALLERY ALBUMS & MEDIA ────────────────────────────────────────────────
exports.getGallery = async (req, res, next) => {
  try {
    const [albums, items] = await Promise.all([
      GalleryAlbum.find().sort('-eventDate -createdAt'),
      GalleryImage.find().populate('album', 'title slug').sort('order -createdAt'),
    ]);
    res.json({ success: true, data: { albums, items } });
  } catch (err) { next(err); }
};

exports.createAlbum = async (req, res, next) => {
  try {
    const { title, category, description, coverImageUrl, eventDate, isPublished } = req.body || {};
    if (!title) return res.status(400).json({ success: false, message: 'Album title required' });
    const slug = await uniqueSlug(GalleryAlbum, title);
    const album = await GalleryAlbum.create({
      title, slug, category, description, coverImageUrl,
      eventDate: eventDate || new Date(), isPublished: isPublished !== false,
    });
    res.status(201).json({ success: true, data: album });
  } catch (err) { next(err); }
};

exports.deleteAlbum = async (req, res, next) => {
  try {
    const album = await GalleryAlbum.findByIdAndDelete(req.params.id);
    if (!album) return res.status(404).json({ success: false, message: 'Album not found' });
    await GalleryImage.updateMany({ album: album._id }, { $set: { album: null } });
    res.json({ success: true, message: 'Album deleted' });
  } catch (err) { next(err); }
};

exports.createGalleryItem = async (req, res, next) => {
  try {
    const { album, title, mediaType, category, url, thumbnailUrl, caption, eventDate, order, isPublished } = req.body || {};
    if (!title || !url) {
      return res.status(400).json({ success: false, message: 'Title and media URL are required' });
    }
    const item = await GalleryImage.create({
      album: album || null,
      title,
      mediaType: mediaType === 'video' ? 'video' : 'image',
      category: category || 'Campus Life',
      url,
      thumbnailUrl,
      caption,
      eventDate: eventDate || new Date(),
      order: Number(order) || 0,
      isPublished: isPublished !== false,
    });
    const populated = await GalleryImage.findById(item._id).populate('album', 'title slug');
    res.status(201).json({ success: true, data: populated });
  } catch (err) { next(err); }
};

exports.updateGalleryItem = async (req, res, next) => {
  try {
    const { album, title, mediaType, category, url, thumbnailUrl, caption, eventDate, order, isPublished } = req.body || {};
    const item = await GalleryImage.findByIdAndUpdate(
      req.params.id,
      { album: album || null, title, mediaType, category, url, thumbnailUrl, caption, eventDate, order: Number(order) || 0, isPublished },
      { new: true, runValidators: true }
    ).populate('album', 'title slug');
    if (!item) return res.status(404).json({ success: false, message: 'Gallery item not found' });
    res.json({ success: true, data: item });
  } catch (err) { next(err); }
};

exports.deleteGalleryItem = async (req, res, next) => {
  try {
    const item = await GalleryImage.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Gallery item not found' });
    res.json({ success: true, message: 'Gallery item deleted' });
  } catch (err) { next(err); }
};

// ── NOTICES ───────────────────────────────────────────────────────────────
exports.getNotices = async (req, res, next) => {
  try {
    const notices = await Notice.find().sort('-isPinned -publishDate -createdAt');
    res.json({ success: true, categories: Notice.CATEGORIES, data: notices });
  } catch (err) { next(err); }
};

exports.createNotice = async (req, res, next) => {
  try {
    const { title, content, category, audience, publishDate, expiryDate, attachmentUrl, attachmentName, isPinned, isPublished } = req.body || {};
    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required' });
    }
    const notice = await Notice.create({
      title, content, category: category || 'School Notice', audience: audience || 'all',
      publishDate: publishDate || new Date(),
      expiryDate: expiryDate || undefined,
      attachmentUrl, attachmentName,
      isPinned: Boolean(isPinned),
      isPublished: isPublished !== false,
    });
    res.status(201).json({ success: true, data: notice });
  } catch (err) { next(err); }
};

exports.updateNotice = async (req, res, next) => {
  try {
    const { title, content, category, audience, publishDate, expiryDate, attachmentUrl, attachmentName, isPinned, isPublished } = req.body || {};
    const notice = await Notice.findByIdAndUpdate(
      req.params.id,
      { title, content, category, audience, publishDate, expiryDate: expiryDate || undefined, attachmentUrl, attachmentName, isPinned, isPublished },
      { new: true, runValidators: true }
    );
    if (!notice) return res.status(404).json({ success: false, message: 'Notice not found' });
    res.json({ success: true, data: notice });
  } catch (err) { next(err); }
};

exports.deleteNotice = async (req, res, next) => {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);
    if (!notice) return res.status(404).json({ success: false, message: 'Notice not found' });
    res.json({ success: true, message: 'Notice deleted' });
  } catch (err) { next(err); }
};

// ── DOWNLOADS ─────────────────────────────────────────────────────────────
exports.getDownloads = async (req, res, next) => {
  try {
    const downloads = await Download.find().sort('-createdAt');
    res.json({ success: true, data: downloads });
  } catch (err) { next(err); }
};

exports.createDownload = async (req, res, next) => {
  try {
    const { title, category, description, fileUrl, fileName, fileSize, academicYear, isPublished } = req.body || {};
    if (!title || !fileUrl) {
      return res.status(400).json({ success: false, message: 'Title and fileUrl are required' });
    }
    const item = await Download.create({
      title, category: category || 'Circular', description, fileUrl, fileName, fileSize, academicYear,
      isPublished: isPublished !== false,
    });
    res.status(201).json({ success: true, data: item });
  } catch (err) { next(err); }
};

exports.updateDownload = async (req, res, next) => {
  try {
    const { title, category, description, fileUrl, fileName, fileSize, academicYear, isPublished } = req.body || {};
    const item = await Download.findByIdAndUpdate(
      req.params.id,
      { title, category, description, fileUrl, fileName, fileSize, academicYear, isPublished },
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ success: false, message: 'Download item not found' });
    res.json({ success: true, data: item });
  } catch (err) { next(err); }
};

exports.deleteDownload = async (req, res, next) => {
  try {
    const item = await Download.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Download item not found' });
    res.json({ success: true, message: 'Download item deleted' });
  } catch (err) { next(err); }
};

// ── SCHOOL CALENDAR ───────────────────────────────────────────────────────
exports.getCalendar = async (req, res, next) => {
  try {
    const entries = await SchoolCalendar.find().sort('date');
    res.json({ success: true, types: SchoolCalendar.TYPES, data: entries });
  } catch (err) { next(err); }
};

exports.createCalendarItem = async (req, res, next) => {
  try {
    const { title, date, endDate, type, audience, description, isPublished } = req.body || {};
    if (!title || !date) return res.status(400).json({ success: false, message: 'Title and date required' });
    const item = await SchoolCalendar.create({
      title,
      date,
      endDate: endDate || undefined,
      type: type || 'Academic',
      audience: audience || 'all',
      description,
      isPublished: isPublished !== false,
    });
    res.status(201).json({ success: true, data: item });
  } catch (err) { next(err); }
};

exports.updateCalendarItem = async (req, res, next) => {
  try {
    const { title, date, endDate, type, audience, description, isPublished } = req.body || {};
    const item = await SchoolCalendar.findByIdAndUpdate(
      req.params.id,
      { title, date, endDate: endDate || undefined, type, audience, description, isPublished },
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ success: false, message: 'Calendar item not found' });
    res.json({ success: true, data: item });
  } catch (err) { next(err); }
};

exports.deleteCalendarItem = async (req, res, next) => {
  try {
    const item = await SchoolCalendar.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Calendar item not found' });
    res.json({ success: true, message: 'Calendar item deleted' });
  } catch (err) { next(err); }
};

// ── ADMISSION & CONTACT ENQUIRIES ─────────────────────────────────────────
exports.getAdmissions = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};
    const items = await AdmissionEnquiry.find(query).sort('-createdAt');
    res.json({ success: true, data: items });
  } catch (err) { next(err); }
};

exports.updateAdmission = async (req, res, next) => {
  try {
    const { status, adminNotes } = req.body || {};
    const item = await AdmissionEnquiry.findByIdAndUpdate(
      req.params.id,
      { status, adminNotes },
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ success: false, message: 'Admission enquiry not found' });
    res.json({ success: true, data: item });
  } catch (err) { next(err); }
};

exports.deleteAdmission = async (req, res, next) => {
  try {
    const item = await AdmissionEnquiry.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Admission enquiry not found' });
    res.json({ success: true, message: 'Admission enquiry deleted' });
  } catch (err) { next(err); }
};

exports.getContacts = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};
    const items = await ContactEnquiry.find(query).sort('-createdAt');
    res.json({ success: true, data: items });
  } catch (err) { next(err); }
};

exports.updateContact = async (req, res, next) => {
  try {
    const { status, adminNotes } = req.body || {};
    const item = await ContactEnquiry.findByIdAndUpdate(
      req.params.id,
      { status, adminNotes },
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ success: false, message: 'Contact enquiry not found' });
    res.json({ success: true, data: item });
  } catch (err) { next(err); }
};

exports.deleteContact = async (req, res, next) => {
  try {
    const item = await ContactEnquiry.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Contact enquiry not found' });
    res.json({ success: true, message: 'Contact enquiry deleted' });
  } catch (err) { next(err); }
};

// ── TIMETABLE MANAGEMENT ──────────────────────────────────────────────────
exports.getTimetables = async (req, res, next) => {
  try {
    const { classId } = req.query;
    const query = classId ? { class: classId } : {};
    const items = await Timetable.find(query).populate('class', 'name grade section').sort('dayOfWeek');
    res.json({ success: true, data: items });
  } catch (err) { next(err); }
};

exports.upsertTimetable = async (req, res, next) => {
  try {
    const { classId, dayOfWeek, periods } = req.body || {};
    if (!classId || !dayOfWeek || !Array.isArray(periods)) {
      return res.status(400).json({ success: false, message: 'classId, dayOfWeek, and periods array are required' });
    }
    const item = await Timetable.findOneAndUpdate(
      { class: classId, dayOfWeek },
      { class: classId, dayOfWeek, periods },
      { new: true, upsert: true, runValidators: true }
    ).populate('class', 'name grade section');
    res.json({ success: true, data: item });
  } catch (err) { next(err); }
};

exports.deleteTimetable = async (req, res, next) => {
  try {
    const item = await Timetable.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Timetable entry not found' });
    res.json({ success: true, message: 'Timetable entry deleted' });
  } catch (err) { next(err); }
};

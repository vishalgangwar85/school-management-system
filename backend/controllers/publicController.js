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

const {
  escapeRegex,
  getStringParam,
  parseMonthYear,
  activeNoticeExpiryFilter,
} = require('../utils/validators');

const getDefaultSchoolInfo = () => new SchoolInformation({}).toObject();
const getDefaultSettings   = () => new WebsiteSettings({}).toObject();

const getOrDefaultConfig = async () => {
  const [infoDoc, settingsDoc] = await Promise.all([
    SchoolInformation.findOne({ key: 'primary' }).lean(),
    WebsiteSettings.findOne({ key: 'primary' }).lean(),
  ]);
  return {
    schoolInfo: infoDoc || getDefaultSchoolInfo(),
    settings:   settingsDoc || getDefaultSettings(),
  };
};

// GET /api/public/home
exports.getHomeData = async (req, res, next) => {
  try {
    const [{ schoolInfo, settings }, banners, activities, events, notices, gallery, leadership] = await Promise.all([
      getOrDefaultConfig(),
      HomepageBanner.find({ isActive: true }).sort('order -createdAt').limit(6).lean(),
      Activity.find({ isPublished: true }).sort('-isFeatured -eventDate').limit(6).lean(),
      Event.find({ isPublished: true }).sort('eventDate').limit(6).lean(),
      Notice.find({ isPublished: true, audience: 'all', ...activeNoticeExpiryFilter() }).sort('-isPinned -publishDate').limit(6).lean(),
      GalleryImage.find({ isPublished: true }).sort('order -eventDate').limit(8).lean(),
      Faculty.find({ isPublished: true, category: 'leadership' }).sort('order').limit(4).lean(),
    ]);

    res.json({
      success: true,
      data: {
        schoolInfo,
        settings,
        banners,
        activities,
        events,
        notices,
        gallery,
        leadership,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/public/school-info
exports.getSchoolInfo = async (req, res, next) => {
  try {
    const data = await getOrDefaultConfig();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// GET /api/public/banners
exports.getBanners = async (req, res, next) => {
  try {
    const banners = await HomepageBanner.find({ isActive: true }).sort('order -createdAt').lean();
    res.json({ success: true, data: banners });
  } catch (err) {
    next(err);
  }
};

// GET /api/public/faculty
exports.getFaculty = async (req, res, next) => {
  try {
    const { category, department, search } = req.query;
    const query = { isPublished: true };
    if (category)   query.category   = String(category).trim();
    if (department) query.department = String(department).trim();
    if (search && String(search).trim()) {
      const safe = escapeRegex(String(search).trim());
      query.$or = [
        { name: { $regex: safe, $options: 'i' } },
        { designation: { $regex: safe, $options: 'i' } },
        { department: { $regex: safe, $options: 'i' } },
      ];
    }
    const faculty = await Faculty.find(query).sort('order name').lean();
    res.json({ success: true, data: faculty });
  } catch (err) {
    next(err);
  }
};

// GET /api/public/activities
exports.getActivities = async (req, res, next) => {
  try {
    const { category, search, slug, page = 1, limit = 24 } = req.query;
    if (slug) {
      const item = await Activity.findOne({ slug: String(slug).toLowerCase().trim(), isPublished: true }).lean();
      if (!item) return res.status(404).json({ success: false, message: 'Activity not found' });
      return res.json({ success: true, data: item });
    }
    const query = { isPublished: true };
    if (category) query.category = String(category).trim();
    if (search && String(search).trim()) {
      const safe = escapeRegex(String(search).trim());
      query.$or = [
        { title: { $regex: safe, $options: 'i' } },
        { summary: { $regex: safe, $options: 'i' } },
        { category: { $regex: safe, $options: 'i' } },
      ];
    }
    const safePage  = Math.max(1, parseInt(page, 10) || 1);
    const safeLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 24));
    const [total, activities] = await Promise.all([
      Activity.countDocuments(query),
      Activity.find(query).sort('-eventDate -createdAt').skip((safePage - 1) * safeLimit).limit(safeLimit).lean(),
    ]);
    res.json({
      success: true,
      total,
      pages: Math.max(1, Math.ceil(total / safeLimit)),
      categories: Activity.CATEGORIES,
      data: activities,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/public/events
exports.getEvents = async (req, res, next) => {
  try {
    const { upcoming, category } = req.query;
    const query = { isPublished: true };
    if (upcoming === 'true')  query.isUpcoming = true;
    if (upcoming === 'false') query.isUpcoming = false;
    if (category) query.category = String(category).trim();
    const events = await Event.find(query).sort('eventDate').lean();
    res.json({ success: true, data: events });
  } catch (err) {
    next(err);
  }
};

// GET /api/public/gallery
exports.getGallery = async (req, res, next) => {
  try {
    const { albumId, mediaType, category } = req.query;
    const itemQuery = { isPublished: true };
    const cleanAlbumId = getStringParam(albumId);
    const cleanMediaType = getStringParam(mediaType);
    const cleanCategory = getStringParam(category);
    if (cleanAlbumId)   itemQuery.album     = cleanAlbumId;
    if (cleanMediaType && ['image', 'video'].includes(cleanMediaType)) itemQuery.mediaType = cleanMediaType;
    if (cleanCategory)  itemQuery.category  = cleanCategory;

    const [albums, items] = await Promise.all([
      GalleryAlbum.find({ isPublished: true }).sort('-eventDate -createdAt').lean(),
      GalleryImage.find(itemQuery).populate('album', 'title slug category').sort('order -eventDate -createdAt').lean(),
    ]);
    res.json({ success: true, data: { albums, items } });
  } catch (err) {
    next(err);
  }
};

// GET /api/public/notices
exports.getNotices = async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 20 } = req.query;
    const query = {
      isPublished: true,
      audience: 'all',
      ...activeNoticeExpiryFilter(),
    };
    const cleanCategory = getStringParam(category);
    const cleanSearch = getStringParam(search);
    if (cleanCategory) query.category = cleanCategory;
    if (cleanSearch) {
      const safe = escapeRegex(cleanSearch);
      query.$or = [
        { title: { $regex: safe, $options: 'i' } },
        { content: { $regex: safe, $options: 'i' } },
      ];
    }
    const safePage  = Math.max(1, parseInt(page, 10) || 1);
    const safeLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
    const [total, notices] = await Promise.all([
      Notice.countDocuments(query),
      Notice.find(query).sort('-isPinned -publishDate -createdAt').skip((safePage - 1) * safeLimit).limit(safeLimit).lean(),
    ]);
    res.json({
      success: true,
      total,
      pages: Math.max(1, Math.ceil(total / safeLimit)),
      categories: Notice.CATEGORIES,
      data: notices,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/public/downloads
exports.getDownloads = async (req, res, next) => {
  try {
    const { category } = req.query;
    const query = { isPublished: true };
    const cleanCategory = getStringParam(category);
    if (cleanCategory) query.category = cleanCategory;
    const downloads = await Download.find(query).sort('-createdAt').lean();
    res.json({ success: true, data: downloads });
  } catch (err) {
    next(err);
  }
};

// GET /api/public/calendar
exports.getCalendar = async (req, res, next) => {
  try {
    const { type, month, year } = req.query;
    const query = { isPublished: true, audience: 'all' };
    const cleanType = getStringParam(type);
    if (cleanType) query.type = cleanType;
    if (month && year) {
      const parsed = parseMonthYear(month, year);
      if (!parsed) {
        return res.status(400).json({ success: false, message: 'Invalid month or year' });
      }
      query.date = {
        $gte: new Date(Date.UTC(parsed.year, parsed.month - 1, 1)),
        $lt:  new Date(Date.UTC(parsed.year, parsed.month, 1)),
      };
    } else if (year) {
      const y = Number(year);
      if (!Number.isInteger(y) || y < 1900 || y > 2100) {
        return res.status(400).json({ success: false, message: 'Invalid year' });
      }
      query.date = {
        $gte: new Date(Date.UTC(y, 0, 1)),
        $lt:  new Date(Date.UTC(y + 1, 0, 1)),
      };
    }
    const entries = await SchoolCalendar.find(query).sort('date').lean();
    res.json({ success: true, data: entries });
  } catch (err) {
    next(err);
  }
};

// POST /api/public/admissions
exports.submitAdmissionEnquiry = async (req, res, next) => {
  try {
    const {
      formType, studentName, parentName, email, phone,
      applyingGrade, academicYear, dateOfBirth, gender, previousSchool, address, message,
    } = req.body || {};

    if (!studentName || !parentName || !email || !phone || !applyingGrade) {
      return res.status(400).json({
        success: false,
        message: 'Student name, parent name, email, phone, and applying grade are required',
      });
    }
    const cleanEmail = String(email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
    }
    const cleanPhone = String(phone).trim();
    if (cleanPhone.length < 7 || cleanPhone.length > 20) {
      return res.status(400).json({ success: false, message: 'Please provide a valid phone number' });
    }

    const enquiry = await AdmissionEnquiry.create({
      formType: formType === 'application' ? 'application' : 'enquiry',
      studentName: String(studentName).trim(),
      parentName: String(parentName).trim(),
      email: cleanEmail,
      phone: cleanPhone,
      applyingGrade: String(applyingGrade).trim(),
      academicYear: academicYear ? String(academicYear).trim() : '',
      dateOfBirth: dateOfBirth ? String(dateOfBirth).trim() : '',
      gender: gender ? String(gender).trim() : '',
      previousSchool: previousSchool ? String(previousSchool).trim() : '',
      address: address ? String(address).trim() : '',
      message: message ? String(message).trim() : '',
    });

    res.status(201).json({
      success: true,
      message: 'Admission submission received successfully',
      data: {
        referenceId: enquiry.referenceId,
        studentName: enquiry.studentName,
        applyingGrade: enquiry.applyingGrade,
        createdAt: enquiry.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/public/contact
exports.submitContactEnquiry = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body || {};
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and message are required',
      });
    }
    const cleanEmail = String(email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
    }

    const contact = await ContactEnquiry.create({
      name: String(name).trim(),
      email: cleanEmail,
      phone: phone ? String(phone).trim() : '',
      subject: subject ? String(subject).trim() : 'General Enquiry',
      message: String(message).trim(),
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your message has been submitted to the school office.',
      data: { id: contact._id, createdAt: contact.createdAt },
    });
  } catch (err) {
    next(err);
  }
};

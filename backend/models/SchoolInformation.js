const mongoose = require('mongoose');

const SchoolInformationSchema = new mongoose.Schema({
  key:                 { type: String, default: 'primary', unique: true },
  schoolName:          { type: String, required: true, trim: true, default: 'EduMatrix Pro Academy' },
  tagline:             { type: String, trim: true, default: 'Inspiring Curiosity, Character & Academic Excellence' },
  establishedYear:     { type: String, trim: true, default: '' },
  affiliationBoard:    { type: String, trim: true, default: '' },
  affiliationNumber:   { type: String, trim: true, default: '' },
  gradesOffered:       { type: String, trim: true, default: 'Pre-Primary to Senior Secondary' },
  introduction:        { type: String, default: 'EduMatrix Pro Academy is a student-centered educational institution dedicated to holistic learning, modern STEM literacy, strong foundational values, and transparent school-parent collaboration.' },
  history:             { type: String, default: 'Built to unite classical academic rigor with digital transparency, our campus integrates smart classrooms, well-equipped laboratories, sports infrastructure, and an integrated digital portal connecting students, educators, and families.' },
  vision:              { type: String, default: 'To nurture confident, compassionate, and analytical learners equipped to contribute responsibly in a rapidly evolving global society.' },
  mission:             { type: String, default: 'To deliver engaging, inquiry-driven education supported by dedicated faculty, safe campus infrastructure, and continuous student mentorship.' },
  coreValues:          { type: [String], default: ['Academic Integrity', 'Curiosity & Innovation', 'Respect & Empathy', 'Discipline & Resilience', 'Community Partnership'] },
  educationalPhilosophy: { type: String, default: 'We believe every learner thrives when conceptual clarity, creative expression, physical wellness, and ethical grounding work hand in hand.' },
  principalName:       { type: String, trim: true, default: 'Principal Office' },
  principalDesignation:{ type: String, trim: true, default: 'Principal' },
  principalPhotoUrl:   { type: String, default: '' },
  principalMessage:    { type: String, default: 'Welcome to EduMatrix Pro Academy. Our mission goes beyond textbooks—we partner closely with parents and educators to help every child discover their strengths, think independently, and grow with confidence.' },
  directorName:        { type: String, trim: true, default: 'School Management Committee' },
  directorDesignation: { type: String, trim: true, default: 'Chairman / Director' },
  directorPhotoUrl:    { type: String, default: '' },
  directorMessage:     { type: String, default: 'Education is the strongest investment a community can make. Together with our faculty and parents, we continuously invest in modern facilities, teacher mentorship, and a safe, supportive learning environment.' },
  address:             { type: String, default: 'Campus Address (Update in Admin Website Management)' },
  phone:               { type: String, default: '' },
  admissionsPhone:     { type: String, default: '' },
  email:               { type: String, default: '' },
  admissionsEmail:     { type: String, default: '' },
  officeHours:         { type: String, default: 'Monday – Saturday, 8:00 AM – 3:30 PM' },
  campusStats: {
    type: [{ label: String, value: String }],
    default: [
      { label: 'Integrated Portals', value: '3 Roles' },
      { label: 'Academic Streams', value: 'STEM, Commerce & Arts' },
      { label: 'Campus Labs & Library', value: 'Modern Facilities' },
      { label: 'Digital Access', value: '24/7 Portal' },
    ],
  },
  socialLinks: {
    facebook:  { type: String, default: '' },
    instagram: { type: String, default: '' },
    youtube:   { type: String, default: '' },
    linkedin:  { type: String, default: '' },
  },
  seo: {
    metaTitle:       { type: String, default: 'EduMatrix Pro — School Website & Digital Campus Portal' },
    metaDescription: { type: String, default: 'Explore EduMatrix Pro academics, campus facilities, activities, admissions, notices, and the integrated Admin, Teacher, and Student portal.' },
  },
}, { timestamps: true });

module.exports = mongoose.model('SchoolInformation', SchoolInformationSchema);

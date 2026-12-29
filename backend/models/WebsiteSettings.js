const mongoose = require('mongoose');

const WebsiteSettingsSchema = new mongoose.Schema({
  key:            { type: String, default: 'primary', unique: true },
  logoUrl:        { type: String, default: '' },
  shortName:      { type: String, default: 'EduMatrix Pro' },
  heroHeadline:   { type: String, default: 'Shaping Thoughtful Learners for a Changing World' },
  heroSubheadline:{ type: String, default: 'A balanced educational environment combining conceptual academics, laboratories, sports, co-curricular growth, and real-time parent-teacher connectivity.' },
  primaryCtaText: { type: String, default: 'Apply for Admission' },
  secondaryCtaText:{ type: String, default: 'Explore School' },
  footerText:     { type: String, default: 'Dedicated to purposeful learning, character building, and transparent digital campus communication.' },
  sections: {
    showAnnouncements: { type: Boolean, default: true },
    showEvents:        { type: Boolean, default: true },
    showGallery:       { type: Boolean, default: true },
    showTestimonials:  { type: Boolean, default: true },
    showAlumni:        { type: Boolean, default: true },
    showCareers:       { type: Boolean, default: true },
  },
  academicWings: {
    type: [{
      name: String,
      grades: String,
      summary: String,
      focusAreas: [String],
    }],
    default: [
      {
        name: 'Pre-Primary Wing',
        grades: 'Nursery – Kindergarten',
        summary: 'Play-based discovery fostering early literacy, numeracy, motor skills, music, and joyful socialization.',
        focusAreas: ['Phonics & Storytelling', 'Sensory & Motor Play', 'Art & Rhythm'],
      },
      {
        name: 'Primary School',
        grades: 'Classes I – V',
        summary: 'Strong foundation in languages, mathematics, environmental awareness, reading habits, and collaborative habits.',
        focusAreas: ['Foundational Literacy & Numeracy', 'Hands-on Discovery', 'Value Education'],
      },
      {
        name: 'Middle School',
        grades: 'Classes VI – VIII',
        summary: 'Structured inquiry across science, mathematics, humanities, coding, and communication skills.',
        focusAreas: ['STEM Lab Explorations', 'Analytical Writing', 'Clubs & Sports'],
      },
      {
        name: 'Secondary School',
        grades: 'Classes IX – X',
        summary: 'Focused academic mastery with laboratory practicals, guided assessments, and study skills mentorship.',
        focusAreas: ['Practical Sciences', 'Mock Assessments', 'Academic Mentoring'],
      },
      {
        name: 'Senior Secondary',
        grades: 'Classes XI – XII',
        summary: 'Specialized subject pathways with dedicated faculty support and career readiness guidance.',
        focusAreas: ['Science, Commerce & Humanities', 'Research Projects', 'Career Counseling'],
      },
    ],
  },
  teachingMethodology: { type: String, default: 'Concept-first instruction pairing interactive classroom discussions with laboratory practice, visual aids, and continuous formative feedback.' },
  examinationSystem:   { type: String, default: 'Balanced periodic assessments, unit evaluations, practical exams, and term reviews tracked transparently inside the Student & Teacher Portal.' },
  facilities: {
    type: [{
      slug: String,
      name: String,
      category: String,
      description: String,
      highlights: [String],
      imageUrl: String,
    }],
    default: [
      {
        slug: 'library',
        name: 'Central Library & Reading Hall',
        category: 'Academics',
        description: 'Quiet, sunlit reading spaces stocked with reference volumes, fiction, periodicals, and guided reading sessions.',
        highlights: ['Age-graded reading sections', 'Reference & competitive exam shelf', 'Digital catalog access'],
        imageUrl: '/images/library-hall.jpg',
      },
      {
        slug: 'computer-lab',
        name: 'Computer & Digital Lab',
        category: 'Technology',
        description: 'Structured workstation lab supporting foundational digital literacy, programming fundamentals, and safe guided internet research.',
        highlights: ['Individual student workstations', 'Coding & productivity workshops', 'Monitored learning network'],
        imageUrl: '/images/stem-lab.jpg',
      },
      {
        slug: 'science-lab',
        name: 'Science & STEM Laboratories',
        category: 'STEM',
        description: 'Dedicated practical lab benches for Physics, Chemistry, Biology, and hands-on experimentation under faculty supervision.',
        highlights: ['Safety-equipped lab stations', 'Experimental apparatus', 'Inquiry project support'],
        imageUrl: '/images/stem-lab.jpg',
      },
      {
        slug: 'sports',
        name: 'Sports Complex & Athletics',
        category: 'Athletics',
        description: 'Outdoor athletic grounds and guided physical education promoting teamwork, stamina, yoga, and sportsmanship.',
        highlights: ['Track & outdoor games', 'Yoga & morning fitness', 'Inter-house tournaments'],
        imageUrl: '/images/sports-campus.jpg',
      },
      {
        slug: 'transportation',
        name: 'School Transportation',
        category: 'Campus Services',
        description: 'Organized route-based campus bus service prioritizing punctual pickups, trained attendants, and verified parent communication.',
        highlights: ['Scheduled city routes', 'Trained bus staff', 'Safety checklists'],
        imageUrl: '/images/sports-campus.jpg',
      },
      {
        slug: 'auditorium',
        name: 'Auditorium & Cultural Hall',
        category: 'Co-Curricular',
        description: 'Multi-purpose indoor auditorium hosting morning assemblies, science fairs, debates, music recitals, and annual celebrations.',
        highlights: ['Stage lighting & acoustics', 'Seminars & workshops', 'Cultural showcases'],
        imageUrl: '/images/library-hall.jpg',
      },
    ],
  },
  admissionsInfo: {
    academicSession: { type: String, default: 'Upcoming Academic Session' },
    procedureSteps:  {
      type: [String],
      default: [
        'Submit the online Admission Enquiry or Application Form below.',
        'Receive a scheduled campus tour & interaction date from the Admissions Office.',
        'Complete document verification and grade-appropriate orientation.',
        'Confirm enrollment through the School Admissions Office.',
      ],
    },
    eligibilityCriteria: { type: String, default: 'Admissions are open subject to seat availability and age-appropriate grade placement as per school guidelines. Contact the Admissions Office for specific class criteria.' },
    requiredDocuments: {
      type: [String],
      default: [
        'Birth Certificate copy',
        'Previous academic report card / Transfer Certificate (where applicable)',
        'Recent passport-size photographs of the student and parents/guardians',
        'Address & identity verification copy',
      ],
    },
    feeNote:           { type: String, default: 'Official fee schedules are issued directly by the School Accounts Office upon enquiry or admission confirmation to ensure accurate class-wise details.' },
    admissionFormUrl:  { type: String, default: '' },
  },
  achievements: {
    type: [{ title: String, year: String, category: String, description: String }],
    default: [
      { title: 'Holistic Co-Curricular Excellence', year: 'Annual', category: 'Campus', description: 'Active participation across science exhibitions, inter-house sports, debate, and cultural showcases.' },
      { title: 'Digital Campus Integration', year: 'Active', category: 'Technology', description: 'Unified attendance, marks tracking, fee transparency, and parent-teacher updates via EduMatrix Pro.' },
    ],
  },
  testimonials: {
    type: [{ name: String, role: String, quote: String, rating: { type: Number, default: 5 } }],
    default: [
      { name: 'Parent Community', role: 'Primary & Middle Wing', quote: 'Teachers provide attentive guidance, and the digital portal makes tracking attendance and academic progress straightforward.', rating: 5 },
      { name: 'Faculty Team', role: 'Academic Department', quote: 'Structured labs, supportive leadership, and digital marks/attendance tools let us focus deeply on student mentoring.', rating: 5 },
    ],
  },
  alumni: {
    type: [{ name: String, batch: String, achievement: String, quote: String, photoUrl: String }],
    default: [],
  },
  careers: {
    type: [{ title: String, department: String, employmentType: String, description: String, isActive: { type: Boolean, default: true } }],
    default: [
      { title: 'Subject Teachers (All Wings)', department: 'Academics', employmentType: 'Full-Time', description: 'Qualified educators passionate about conceptual teaching, student mentoring, and co-curricular involvement.', isActive: true },
    ],
  },
}, { timestamps: true });

module.exports = mongoose.model('WebsiteSettings', WebsiteSettingsSchema);

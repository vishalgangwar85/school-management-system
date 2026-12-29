import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';

const WebsiteContext = createContext(null);

const FALLBACK_HOME = {
  schoolInfo: {
    schoolName: 'EduMatrix Pro Academy',
    tagline: 'Inspiring Curiosity, Character & Academic Excellence',
    establishedYear: '',
    affiliationBoard: '',
    affiliationNumber: '',
    gradesOffered: 'Pre-Primary to Senior Secondary',
    introduction: 'EduMatrix Pro Academy is a student-centered educational institution dedicated to holistic learning, modern STEM literacy, strong foundational values, and transparent school-parent collaboration.',
    history: 'Built to unite classical academic rigor with digital transparency, our campus integrates smart classrooms, well-equipped laboratories, sports infrastructure, and an integrated digital portal connecting students, educators, and families.',
    vision: 'To nurture confident, compassionate, and analytical learners equipped to contribute responsibly in a rapidly evolving global society.',
    mission: 'To deliver engaging, inquiry-driven education supported by dedicated faculty, safe campus infrastructure, and continuous student mentorship.',
    coreValues: ['Academic Integrity', 'Curiosity & Innovation', 'Respect & Empathy', 'Discipline & Resilience', 'Community Partnership'],
    educationalPhilosophy: 'We believe every learner thrives when conceptual clarity, creative expression, physical wellness, and ethical grounding work hand in hand.',
    principalName: 'Principal Office',
    principalDesignation: 'Principal',
    principalPhotoUrl: '',
    principalMessage: 'Welcome to EduMatrix Pro Academy. Our mission goes beyond textbooks—we partner closely with parents and educators to help every child discover their strengths, think independently, and grow with confidence.',
    directorName: 'School Management Committee',
    directorDesignation: 'Chairman / Director',
    directorPhotoUrl: '',
    directorMessage: 'Education is the strongest investment a community can make. Together with our faculty and parents, we continuously invest in modern facilities, teacher mentorship, and a safe, supportive learning environment.',
    address: 'Campus Address (Configurable via Admin Website Management)',
    phone: '',
    admissionsPhone: '',
    email: '',
    admissionsEmail: '',
    officeHours: 'Monday – Saturday, 8:00 AM – 3:30 PM',
    campusStats: [
      { label: 'Integrated Portals', value: '3 Roles' },
      { label: 'Academic Streams', value: 'STEM, Commerce & Arts' },
      { label: 'Labs & Library', value: 'Modern Campus' },
      { label: 'Digital Access', value: '24/7 Portal' },
    ],
    socialLinks: {},
  },
  settings: {
    shortName: 'EduMatrix Pro',
    logoUrl: '',
    heroHeadline: 'Shaping Thoughtful Learners for a Changing World',
    heroSubheadline: 'A balanced educational environment combining conceptual academics, laboratories, sports, co-curricular growth, and real-time parent-teacher connectivity.',
    primaryCtaText: 'Apply for Admission',
    secondaryCtaText: 'Explore School',
    footerText: 'Dedicated to purposeful learning, character building, and transparent digital campus communication.',
    sections: { showAnnouncements: true, showEvents: true, showGallery: true, showTestimonials: true, showAlumni: true, showCareers: true },
    academicWings: [
      { name: 'Pre-Primary Wing', grades: 'Nursery – Kindergarten', summary: 'Play-based discovery fostering early literacy, numeracy, motor skills, music, and joyful socialization.', focusAreas: ['Phonics & Storytelling', 'Sensory Play', 'Art & Rhythm'] },
      { name: 'Primary School', grades: 'Classes I – V', summary: 'Strong foundation in languages, mathematics, environmental awareness, reading habits, and teamwork.', focusAreas: ['Foundational Literacy', 'Hands-on Discovery', 'Value Education'] },
      { name: 'Middle School', grades: 'Classes VI – VIII', summary: 'Structured inquiry across science, mathematics, humanities, digital literacy, and communication skills.', focusAreas: ['STEM Labs', 'Analytical Writing', 'Clubs & Sports'] },
      { name: 'Secondary School', grades: 'Classes IX – X', summary: 'Focused academic mastery with laboratory practicals, guided assessments, and study mentorship.', focusAreas: ['Practical Sciences', 'Assessments', 'Mentorship'] },
      { name: 'Senior Secondary', grades: 'Classes XI – XII', summary: 'Specialized subject pathways with dedicated faculty support and career readiness guidance.', focusAreas: ['Science & Commerce', 'Humanities', 'Career Guidance'] },
    ],
    teachingMethodology: 'Concept-first instruction pairing interactive classroom discussions with laboratory practice, visual aids, and continuous formative feedback.',
    examinationSystem: 'Balanced periodic assessments, unit evaluations, practical exams, and term reviews tracked transparently inside the Student & Teacher Portal.',
    facilities: [
      { slug: 'library', name: 'Central Library & Reading Hall', category: 'Academics', description: 'Quiet, sunlit reading spaces stocked with reference volumes, fiction, periodicals, and guided reading sessions.', highlights: ['Age-graded reading sections', 'Reference shelf', 'Quiet study zone'], imageUrl: '/images/library-hall.jpg' },
      { slug: 'science-lab', name: 'Science & STEM Laboratories', category: 'STEM', description: 'Dedicated practical lab benches for Physics, Chemistry, Biology, robotics, and hands-on experimentation under faculty supervision.', highlights: ['Safety-equipped stations', 'Experimental apparatus', 'Robotics & coding'], imageUrl: '/images/stem-lab.jpg' },
      { slug: 'sports', name: 'Sports Complex & Athletics', category: 'Athletics', description: 'Outdoor athletic grounds and guided physical education promoting teamwork, stamina, yoga, and sportsmanship.', highlights: ['Running track & field', 'Yoga & fitness', 'Inter-house sports'], imageUrl: '/images/sports-campus.jpg' },
      { slug: 'computer-lab', name: 'Computer & Digital Lab', category: 'Technology', description: 'Structured workstation lab supporting foundational digital literacy, coding, and guided research.', highlights: ['Individual workstations', 'Coding workshops', 'Guided learning'], imageUrl: '/images/stem-lab.jpg' },
      { slug: 'transportation', name: 'School Transportation', category: 'Campus Services', description: 'Organized route-based campus transport prioritizing punctual pickups, trained attendants, and parent communication.', highlights: ['Scheduled routes', 'Trained attendants', 'Safety checklists'], imageUrl: '/images/sports-campus.jpg' },
      { slug: 'auditorium', name: 'Auditorium & Cultural Hall', category: 'Co-Curricular', description: 'Multi-purpose indoor hall hosting assemblies, science fairs, debates, music recitals, and annual celebrations.', highlights: ['Stage & acoustics', 'Workshops & seminars', 'Cultural showcases'], imageUrl: '/images/library-hall.jpg' },
    ],
    admissionsInfo: {
      academicSession: 'Upcoming Academic Session',
      procedureSteps: [
        'Submit the online Admission Enquiry or Application Form.',
        'Receive a scheduled campus interaction & orientation date from the Admissions Office.',
        'Complete document verification with the Admissions Coordinator.',
        'Confirm seat allotment through the School Office.',
      ],
      eligibilityCriteria: 'Admissions are open subject to seat availability and age-appropriate grade placement as per school guidelines.',
      requiredDocuments: ['Birth Certificate copy', 'Previous academic report card / Transfer Certificate (if applicable)', 'Passport-size student & parent photographs', 'Address & identity verification copy'],
      feeNote: 'Official fee schedules are provided directly by the School Accounts Office during the admission process.',
      admissionFormUrl: '',
    },
    achievements: [],
    testimonials: [],
    alumni: [],
    careers: [],
  },
  banners: [],
  activities: [],
  events: [],
  notices: [],
  gallery: [],
  leadership: [],
};

export const WebsiteProvider = ({ children }) => {
  const [homeData, setHomeData] = useState(FALLBACK_HOME);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get('/public/home');
      if (data?.success && data?.data) {
        setHomeData({
          schoolInfo: { ...FALLBACK_HOME.schoolInfo, ...(data.data.schoolInfo || {}) },
          settings:   { ...FALLBACK_HOME.settings,   ...(data.data.settings || {}) },
          banners:    data.data.banners    || [],
          activities: data.data.activities || [],
          events:     data.data.events     || [],
          notices:    data.data.notices    || [],
          gallery:    data.data.gallery    || [],
          leadership: data.data.leadership || [],
        });
      }
    } catch {
      // Keep graceful defaults if backend/DB is temporarily unavailable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <WebsiteContext.Provider value={{ ...homeData, loading, refresh }}>
      {children}
    </WebsiteContext.Provider>
  );
};

export const useWebsite = () => {
  const ctx = useContext(WebsiteContext);
  if (!ctx) throw new Error('useWebsite must be inside WebsiteProvider');
  return ctx;
};

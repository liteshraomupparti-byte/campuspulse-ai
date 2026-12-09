import type {
  ActivityItem,
  CampusEvent,
  CampusTask,
  KnowledgeArticle,
  UploadedNoticeDocument,
  UserSettings,
} from '@/types/campus';

export const DEFAULT_USER_SETTINGS: UserSettings = {
  studentName: 'Aarav Sharma',
  studentId: 'CS24B1042',
  department: 'B.Tech Computer Science & Engineering',
  semester: 'Fall 2026 · Semester 5',
  email: 'aarav.sharma@campuspulse.edu',
  notifications: {
    deadlineAlerts: true,
    examUpdates: true,
    newNotices: true,
    dailyDigest: false,
  },
  assistantPrefs: {
    showCitationsByDefault: true,
    strictGroundedMode: true,
  },
  interfacePrefs: {
    compactDensity: false,
    reducedMotion: false,
  },
};

export const INITIAL_EVENTS: CampusEvent[] = [
  {
    id: 'evt-1',
    code: 'EXM-301',
    title: 'CS301 Operating Systems — End-Semester Exam',
    date: '2026-12-14',
    time: '09:30 AM – 12:30 PM',
    location: 'Academic Block A · Hall A-204',
    category: 'Examination',
    priority: 'high',
    organizer: 'Office of the Controller of Examinations',
    description:
      'Closed-book written examination covering process scheduling, synchronization, virtual memory, and file systems. Reporting time is 09:00 AM with stamped Hall Ticket.',
    rsvpStatus: 'going',
    sourceRef: 'COE/EXAM/2026-114 · p.2',
  },
  {
    id: 'evt-2',
    code: 'EVT-089',
    title: 'AI Systems & Campus Innovation Hackathon Kickoff',
    date: '2026-12-15',
    time: '05:00 PM – 08:30 PM',
    location: 'Innovation Hub · Auditorium 1',
    category: 'Campus Event',
    priority: 'medium',
    organizer: 'ACM Student Chapter & AI Research Lab',
    description:
      'Opening keynote, problem statement release, and mentor office hours for the 36-hour Winter Innovation Sprint.',
    rsvpStatus: 'interested',
    sourceRef: 'STU/EVT/2026-089 · p.1',
  },
  {
    id: 'evt-3',
    code: 'EXM-305',
    title: 'CS305 Database Management Systems — End-Semester Exam',
    date: '2026-12-17',
    time: '09:30 AM – 12:30 PM',
    location: 'Academic Block B · Hall B-102',
    category: 'Examination',
    priority: 'high',
    organizer: 'Office of the Controller of Examinations',
    description:
      'Covers relational algebra, normalization, query optimization, transaction concurrency, and recovery protocols.',
    rsvpStatus: 'going',
    sourceRef: 'COE/EXAM/2026-114 · p.3',
  },
  {
    id: 'evt-4',
    code: 'REG-208',
    title: 'Winter 2027 Registration Helpdesk & Advisor Sign-Off',
    date: '2026-12-18',
    time: '10:00 AM – 04:00 PM',
    location: 'Registrar Wing · Room R-105',
    category: 'Registration',
    priority: 'high',
    organizer: 'Office of the Academic Registrar',
    description:
      'In-person verification desk for fee clearance receipts, elective overrides, and mandatory faculty advisor signatures.',
    rsvpStatus: 'none',
    sourceRef: 'REG/CIR/2026-208 · p.1',
  },
  {
    id: 'evt-5',
    code: 'EXM-309',
    title: 'CS309 Computer Networks — End-Semester Exam',
    date: '2026-12-21',
    time: '02:00 PM – 05:00 PM',
    location: 'Academic Block A · Hall A-108',
    category: 'Examination',
    priority: 'high',
    organizer: 'Office of the Controller of Examinations',
    description:
      'Final assessment covering TCP/IP, routing algorithms, congestion control, DNS, and TLS fundamentals.',
    rsvpStatus: 'going',
    sourceRef: 'COE/EXAM/2026-114 · p.4',
  },
  {
    id: 'evt-6',
    code: 'CDC-041',
    title: 'Summer 2027 Research & Industry Internship Briefing',
    date: '2026-12-22',
    time: '03:30 PM – 05:00 PM',
    location: 'Career Development Center · Seminar Room 2',
    category: 'Career',
    priority: 'medium',
    organizer: 'Training & Placement Cell',
    description:
      'Resume review standards, faculty recommendation letter timelines, and partner company interview calendar.',
    rsvpStatus: 'interested',
    sourceRef: 'CDC/INT/2026-041 · p.1',
  },
  {
    id: 'evt-7',
    code: 'DSC-019',
    title: 'Design Systems & Frontend Architecture Workshop',
    date: '2026-12-12',
    time: '04:00 PM – 06:00 PM',
    location: 'Design Studio · Lab 304',
    category: 'Club',
    priority: 'low',
    organizer: 'Developer Student Club',
    description:
      'Hands-on session exploring accessible component systems, keyboard workflows, and TypeScript architecture.',
    rsvpStatus: 'none',
    sourceRef: 'DSC/WK/2026-19 · p.1',
  },
  {
    id: 'evt-8',
    code: 'LIB-052',
    title: 'Central Library 24x7 Finals Study Week Begins',
    date: '2026-12-10',
    time: 'All Day (24 Hours)',
    location: 'Central Knowledge Library · Floors 1–3',
    category: 'Academic',
    priority: 'low',
    organizer: 'University Library Administration',
    description:
      'Extended overnight study rooms, quiet exam zones, and extra reserve textbook borrowing active through Dec 22.',
    rsvpStatus: 'going',
    sourceRef: 'LIB/NOT/2026-052 · p.1',
  },
];

export const INITIAL_TASKS: CampusTask[] = [
  {
    id: 'tsk-1',
    code: 'CMP-101',
    title: 'Submit CS390 Capstone Architecture Report (Milestone 2)',
    dueDate: '2026-12-11',
    category: 'Academic',
    priority: 'high',
    completed: false,
    courseOrDept: 'CS390 · Software Engineering',
    notes: 'Upload PDF report and repository link on the Academic Portal before 11:59 PM.',
    sourceRef: 'DEPT/CSE/2026-077',
  },
  {
    id: 'tsk-2',
    code: 'CMP-102',
    title: 'Download & verify Fall 2026 Examination Hall Ticket',
    dueDate: '2026-12-12',
    category: 'Examination',
    priority: 'high',
    completed: false,
    courseOrDept: 'Controller of Examinations',
    notes: 'Confirm photo, roll number, and subject codes (CS301, CS305, CS309); get department stamp.',
    sourceRef: 'COE/EXAM/2026-114',
  },
  {
    id: 'tsk-3',
    code: 'CMP-103',
    title: 'Clear Central Library overdue book return & dues',
    dueDate: '2026-12-13',
    category: 'Academic',
    priority: 'medium',
    completed: false,
    courseOrDept: 'Central Library',
    notes: 'Required before generating the Semester No-Dues certificate for Winter 2027 registration.',
    sourceRef: 'LIB/NOT/2026-052',
  },
  {
    id: 'tsk-4',
    code: 'CMP-104',
    title: 'Complete Winter 2027 Course Registration & Fee Clearance',
    dueDate: '2026-12-18',
    category: 'Registration',
    priority: 'high',
    completed: false,
    courseOrDept: 'Academic Registrar',
    notes: 'Attach Fee Receipt, Faculty Advisor signed elective sheet, and Hostel No-Dues form.',
    sourceRef: 'REG/CIR/2026-208',
  },
  {
    id: 'tsk-5',
    code: 'CMP-105',
    title: 'Register team roster for Winter AI Hackathon',
    dueDate: '2026-12-14',
    category: 'Campus Event',
    priority: 'medium',
    completed: false,
    courseOrDept: 'ACM Student Chapter',
    notes: 'Max 4 students per team; include track selection and repository handles.',
    sourceRef: 'STU/EVT/2026-089',
  },
  {
    id: 'tsk-6',
    code: 'CMP-106',
    title: 'Submit Summer 2027 Research Internship Statement of Purpose',
    dueDate: '2026-12-23',
    category: 'Career',
    priority: 'low',
    completed: false,
    courseOrDept: 'Training & Placement Cell',
    notes: 'Include CGPA verification extract and two faculty references.',
    sourceRef: 'CDC/INT/2026-041',
  },
  {
    id: 'tsk-7',
    code: 'CMP-099',
    title: 'Complete Fall 2026 Faculty Course Feedback Survey',
    dueDate: '2026-12-08',
    category: 'Academic',
    priority: 'medium',
    completed: true,
    courseOrDept: 'Academic Quality Assurance',
    notes: 'Submitted on the student portal to unlock examination hall tickets.',
    sourceRef: 'REG/CIR/2026-195',
  },
  {
    id: 'tsk-8',
    code: 'CMP-098',
    title: 'Verify Semester 5 Internal Assessment Marks',
    dueDate: '2026-12-06',
    category: 'Examination',
    priority: 'medium',
    completed: true,
    courseOrDept: 'CSE Department Office',
    notes: 'Signed off internal lab and quiz marks for CS301, CS305, and CS309.',
    sourceRef: 'DEPT/CSE/2026-071',
  },
  {
    id: 'tsk-9',
    code: 'CMP-097',
    title: 'Confirm Elective Preferences with Faculty Advisor',
    dueDate: '2026-12-05',
    category: 'Registration',
    priority: 'low',
    completed: true,
    courseOrDept: 'Academic Advisory',
    notes: 'Approved Distributed Systems and Applied Machine Learning for Winter 2027.',
    sourceRef: 'REG/CIR/2026-208',
  },
];

export const INITIAL_NOTICES: UploadedNoticeDocument[] = [
  {
    id: 'doc-1',
    fileName: 'Fall_2026_EndSem_Exam_Schedule_COE114.pdf',
    fileType: 'pdf',
    fileSizeBytes: 428600,
    uploadedAt: '2026-12-08T14:20:00Z',
    status: 'processed',
    pageCount: 4,
    rawTextPreview: `OFFICE OF THE CONTROLLER OF EXAMINATIONS
Circular Ref: COE/EXAM/2026-114 | Date: December 6, 2026

SUBJECT: End-Semester Theory Examination Schedule & Candidate Guidelines (Fall 2026)

1. GENERAL ANNOUNCEMENTS
- Fall 2026 End-Semester Examinations for B.Tech Semester 5 commence Monday, December 14, 2026.
- Electronic devices, smartwatches, and programmable calculators are strictly prohibited inside exam halls.
- Seating charts will be published on the ERP portal 24 hours prior to each paper.

2. EXAMINATION TIMETABLE (CSE - SEMESTER 5)
- CS301 Operating Systems: Dec 14, 2026 | 09:30 AM – 12:30 PM | Hall A-204
- CS305 Database Management Systems: Dec 17, 2026 | 09:30 AM – 12:30 PM | Hall B-102
- CS309 Computer Networks: Dec 21, 2026 | 02:00 PM – 05:00 PM | Hall A-108

3. ELIGIBILITY & ATTENDANCE
- Minimum 75% cumulative attendance per course as of December 5, 2026.
- Medical condonation (65%–74%) requires Dean Academic Affairs approval before Dec 11, 2026.
- Mandatory completion of Fall 2026 Course Feedback Survey prior to Hall Ticket generation.

4. REQUIRED STUDENT ACTIONS
- Download Hall Ticket from ERP and obtain Department Stamp by December 12, 2026 (04:00 PM).
- Report to the designated exam hall 30 minutes prior to commencement with original Student ID.`,
    extracted: {
      noticeTitle: 'End-Semester Theory Examination Schedule & Candidate Guidelines (Fall 2026)',
      issuingDepartment: 'Office of the Controller of Examinations',
      referenceNumber: 'COE/EXAM/2026-114',
      publishedDate: '2026-12-06',
      summary:
        'Official timetable, hall allocation, attendance eligibility criteria, and mandatory Hall Ticket verification steps for Fall 2026 B.Tech Semester 5 theory examinations.',
      importantAnnouncements: [
        'B.Tech Semester 5 End-Semester Examinations begin Monday, December 14, 2026.',
        'Smartwatches, mobile phones, and programmable calculators are strictly prohibited inside exam halls.',
        'Individual seating plans are published on the Student ERP 24 hours before each examination.',
      ],
      importantDates: [
        {
          label: 'CS301 Operating Systems Exam',
          date: '2026-12-14',
          detail: '09:30 AM – 12:30 PM · Academic Block A, Hall A-204',
        },
        {
          label: 'CS305 Database Management Systems Exam',
          date: '2026-12-17',
          detail: '09:30 AM – 12:30 PM · Academic Block B, Hall B-102',
        },
        {
          label: 'CS309 Computer Networks Exam',
          date: '2026-12-21',
          detail: '02:00 PM – 05:00 PM · Academic Block A, Hall A-108',
        },
      ],
      submissionDeadlines: [
        {
          task: 'Medical Attendance Condonation Application (if 65%–74%)',
          deadline: '2026-12-11',
          priority: 'high',
          submissionChannel: 'Dean of Academic Affairs Desk (Block A, Room 102)',
        },
        {
          task: 'Hall Ticket Download & Department Verification Stamp',
          deadline: '2026-12-12',
          priority: 'high',
          submissionChannel: 'Student ERP Portal + CSE Department Office',
        },
      ],
      requiredStudentActions: [
        { step: 'Verify 75%+ course attendance on Student ERP', owner: 'Student', completed: true },
        { step: 'Print Fall 2026 Hall Ticket and obtain CSE Department stamp', owner: 'Student', completed: false },
        { step: 'Carry original physical Student ID card and report 30 min early', owner: 'Student', completed: false },
      ],
      eligibilityCriteria: [
        'Minimum 75% attendance in each registered theory course as of December 5, 2026.',
        'Students with 65%–74% attendance must obtain written Dean Academic medical condonation by Dec 11.',
        'Fall 2026 Course Feedback Survey must be marked complete on the ERP.',
        'Zero pending examination fee arrears.',
      ],
      sourcePageReferences: [
        {
          page: 1,
          section: 'Section 1 & 4 — General Guidelines & Hall Ticket Verification',
          snippet: 'Obtain Department Stamp by December 12, 2026 (04:00 PM); report 30 minutes early.',
        },
        {
          page: 2,
          section: 'Section 2 — CSE Semester 5 Exam Timetable (CS301)',
          snippet: 'CS301 Operating Systems scheduled Dec 14, 2026, 09:30 AM – 12:30 PM, Hall A-204.',
        },
        {
          page: 3,
          section: 'Section 2 — CSE Semester 5 Exam Timetable (CS305 & CS309)',
          snippet: 'CS305 on Dec 17 (Hall B-102); CS309 on Dec 21 (Hall A-108).',
        },
        {
          page: 4,
          section: 'Section 3 — Attendance & Condonation Policy',
          snippet: 'Minimum 75% attendance required; medical condonation window closes Dec 11, 2026.',
        },
      ],
      extractionConfidence: 0.97,
    },
  },
  {
    id: 'doc-2',
    fileName: 'Winter_2027_Registration_Fee_Clearance_REG208.pdf',
    fileType: 'pdf',
    fileSizeBytes: 312450,
    uploadedAt: '2026-12-07T09:15:00Z',
    status: 'processed',
    pageCount: 3,
    rawTextPreview: `OFFICE OF THE ACADEMIC REGISTRAR
Circular Ref: REG/CIR/2026-208 | Date: December 4, 2026

SUBJECT: Winter 2027 Semester Registration, Elective Selection & Document Verification

1. REGISTRATION WINDOW
- Online pre-registration opens December 10, 2026 and closes December 18, 2026 at 05:00 PM.
- Late registration (December 19–22, 2026) attracts a standard administrative late fee of INR 1,500.

2. REQUIRED DOCUMENTS FOR REGISTRATION
- Provisional Semester 5 Academic Transcript / ERP Grade Summary.
- Winter 2027 Tuition & Mess Fee Clearance Receipt (Finance Portal PDF).
- Faculty Advisor Signed Elective Course Plan (minimum 18 credits, maximum 24 credits).
- Valid Original University Student ID Card.
- Library & Hostel No-Dues Certificate (mandatory for all residential scholars).

3. ELIGIBILITY CRITERIA
- Minimum CGPA of 5.5 required for standard full-credit registration; students below 5.5 require Academic Standing Committee review.
- All prior semester tuition balances and library fines must be cleared before portal unlock.`,
    extracted: {
      noticeTitle: 'Winter 2027 Semester Registration, Elective Selection & Document Verification',
      issuingDepartment: 'Office of the Academic Registrar',
      referenceNumber: 'REG/CIR/2026-208',
      publishedDate: '2026-12-04',
      summary:
        'Complete checklist of required documents, credit limits, fee clearance timelines, and advisor sign-off steps for Winter 2027 semester registration.',
      importantAnnouncements: [
        'Online pre-registration for Winter 2027 opens December 10 and closes December 18, 2026 at 05:00 PM.',
        'Late registration between December 19 and December 22 incurs an INR 1,500 late fee.',
        'Elective course loads must fall between 18 and 24 credits and carry Faculty Advisor approval.',
      ],
      importantDates: [
        {
          label: 'Pre-Registration Portal Opens',
          date: '2026-12-10',
          detail: '10:00 AM via Student ERP → Academic Registration',
        },
        {
          label: 'In-Person Advisor Verification Helpdesk',
          date: '2026-12-18',
          detail: '10:00 AM – 04:00 PM · Registrar Wing, Room R-105',
        },
        {
          label: 'Late Registration Window Closes',
          date: '2026-12-22',
          detail: '05:00 PM (with INR 1,500 late fee)',
        },
      ],
      submissionDeadlines: [
        {
          task: 'Library & Hostel No-Dues Clearance',
          deadline: '2026-12-13',
          priority: 'medium',
          submissionChannel: 'Central Library & Warden Office Portal',
        },
        {
          task: 'Winter 2027 Course Registration & Fee Receipt Upload',
          deadline: '2026-12-18',
          priority: 'high',
          submissionChannel: 'Student ERP Registration Module',
        },
      ],
      requiredStudentActions: [
        { step: 'Pay Winter 2027 tuition & download Finance Fee Clearance Receipt', owner: 'Student', completed: false },
        { step: 'Obtain Faculty Advisor signature on elective course plan (18–24 credits)', owner: 'Student & Advisor', completed: false },
        { step: 'Upload No-Dues certificate, ERP grade summary, and valid Student ID copy', owner: 'Student', completed: false },
      ],
      eligibilityCriteria: [
        'Minimum CGPA of 5.5 for unrestricted full-credit registration.',
        'Students below 5.5 CGPA must meet the Academic Standing Committee prior to elective selection.',
        'Zero outstanding tuition, hostel, or library fines.',
      ],
      sourcePageReferences: [
        {
          page: 1,
          section: 'Section 1 — Registration Schedule & Late Fee Policy',
          snippet: 'Closes December 18, 2026 at 05:00 PM; late window Dec 19–22 incurs INR 1,500 fee.',
        },
        {
          page: 2,
          section: 'Section 2 — Mandatory Registration Document Checklist',
          snippet: 'Requires Transcript, Fee Clearance Receipt, Advisor-Signed Plan, Student ID, and No-Dues.',
        },
        {
          page: 3,
          section: 'Section 3 — Academic Standing & Credit Caps',
          snippet: '18–24 credits allowed; CGPA ≥ 5.5 required for standard registration.',
        },
      ],
      extractionConfidence: 0.96,
    },
  },
  {
    id: 'doc-3',
    fileName: 'Campus_Hackathon_Winter_Sprint_Notice.txt',
    fileType: 'txt',
    fileSizeBytes: 3420,
    uploadedAt: '2026-12-06T18:45:00Z',
    status: 'processed',
    pageCount: 1,
    rawTextPreview: `ACM STUDENT CHAPTER & AI RESEARCH LAB — CAMPUS NOTICE
Ref: STU/EVT/2026-089 | Date: December 5, 2026

Title: Winter Innovation & AI Systems Hackathon 2026

Announcements:
- CampusPulse Open 2026 runs December 15–17 at the Innovation Hub Auditorium.
- Tracks include Campus Automation, Developer Productivity, Healthcare AI, and FinTech Security.
- Free cloud GPU vouchers will be allocated to all verified finalist teams.

Important Dates:
- Team Registration Deadline: December 14, 2026 (11:59 PM)
- Kickoff & Problem Statement Release: December 15, 2026 (05:00 PM)
- Final Demo Day & Jury Evaluation: December 17, 2026 (02:00 PM)

Required Student Actions:
- Form a team of 2 to 4 enrolled students and submit profiles on the Innovation Portal.
- Attend mandatory orientation on December 15 at 05:00 PM.

Eligibility Criteria:
- Open to all full-time undergraduate and postgraduate students with valid campus email IDs.
- Cross-department teams are strongly encouraged.`,
    extracted: {
      noticeTitle: 'Winter Innovation & AI Systems Hackathon 2026',
      issuingDepartment: 'ACM Student Chapter & AI Research Lab',
      referenceNumber: 'STU/EVT/2026-089',
      publishedDate: '2026-12-05',
      summary:
        'Call for entries for the 36-hour campus AI hackathon featuring four engineering tracks, compute grants, and live jury demos.',
      importantAnnouncements: [
        '36-hour Winter Innovation Sprint runs December 15–17 at Innovation Hub Auditorium 1.',
        'Four tracks: Campus Automation, Developer Productivity, Healthcare AI, and FinTech Security.',
        'Verified finalist teams receive cloud compute grants.',
      ],
      importantDates: [
        {
          label: 'Kickoff & Problem Release',
          date: '2026-12-15',
          detail: '05:00 PM · Innovation Hub Auditorium 1',
        },
        {
          label: 'Final Demo Day & Jury Evaluation',
          date: '2026-12-17',
          detail: '02:00 PM · Innovation Hub Main Stage',
        },
      ],
      submissionDeadlines: [
        {
          task: 'Team Roster & Track Proposal Submission',
          deadline: '2026-12-14',
          priority: 'medium',
          submissionChannel: 'Innovation Portal',
        },
      ],
      requiredStudentActions: [
        { step: 'Assemble a 2–4 member team and register team profiles', owner: 'Team Lead', completed: false },
        { step: 'Attend kickoff & orientation on Dec 15 at 5:00 PM', owner: 'All Members', completed: false },
      ],
      eligibilityCriteria: [
        'All full-time UG and PG students with an active campus email address.',
        'Teams must consist of 2–4 members; interdisciplinary teams encouraged.',
      ],
      sourcePageReferences: [
        {
          page: 1,
          section: 'Full Plain-Text Circular (Lines 1–28)',
          snippet: 'Team registration closes Dec 14, 2026 (11:59 PM); kickoff Dec 15 at 05:00 PM.',
        },
      ],
      extractionConfidence: 0.94,
    },
  },
];

export const INITIAL_KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'kb-1',
    title: 'Semester Registration Document Checklist & Fee Clearance Procedure',
    category: 'Administrative',
    department: 'Office of the Academic Registrar',
    documentCode: 'REG/CIR/2026-208',
    lastUpdated: '2026-12-04',
    summary:
      'Step-by-step requirements for Winter 2027 course registration, including mandatory documents, advisor sign-off, and credit load policies.',
    content: [
      'Every continuing student must complete online pre-registration between December 10 and December 18, 2026 (05:00 PM).',
      'Mandatory documents required: (1) Provisional Semester Grade Transcript / ERP Summary, (2) Tuition & Mess Fee Clearance Receipt, (3) Faculty Advisor Signed Course Plan (18–24 credits), (4) Valid Original Student ID Card, and (5) Library & Hostel No-Dues Certificate for residential students.',
      'Students unable to complete registration before December 18 may register during the late window (Dec 19–22) with a standard INR 1,500 administrative fee.',
    ],
    tags: ['registration', 'documents', 'fees', 'no-dues', 'advisor'],
    sourceDocument: 'Winter_2027_Registration_Fee_Clearance_REG208.pdf',
    pageReference: 'Pages 1–3',
    bookmarked: true,
  },
  {
    id: 'kb-2',
    title: 'Fall 2026 End-Semester Examination Rules, Attendance & Hall Tickets',
    category: 'Examinations',
    department: 'Controller of Examinations',
    documentCode: 'COE/EXAM/2026-114',
    lastUpdated: '2026-12-06',
    summary:
      'Attendance eligibility thresholds, medical condonation workflow, Hall Ticket stamping deadline, and exam hall conduct rules.',
    content: [
      'A minimum of 75% attendance in each registered course is mandatory to sit for End-Semester Theory Examinations.',
      'Medical condonation is available for students between 65% and 74% attendance upon submitting certified medical documentation to the Dean of Academic Affairs by December 11, 2026.',
      'Hall Tickets must be downloaded after completing the Fall 2026 Faculty Feedback Survey and stamped by the respective department office before December 12, 2026 at 04:00 PM.',
    ],
    tags: ['exams', 'hall-ticket', 'attendance', 'condonation', 'schedule'],
    sourceDocument: 'Fall_2026_EndSem_Exam_Schedule_COE114.pdf',
    pageReference: 'Pages 1–4',
    bookmarked: true,
  },
  {
    id: 'kb-3',
    title: 'Academic Credit Load, Audit Courses & Elective Drop/Add Policy',
    category: 'Academic FAQs',
    department: 'Dean of Academic Affairs',
    documentCode: 'DAA/HANDBOOK/2026-09',
    lastUpdated: '2026-11-18',
    summary:
      'How many credits undergraduate students can register for per semester, overload approval rules, and the two-week add/drop period.',
    content: [
      'Standard semester registration permits 18 to 24 credits. Students with a CGPA of 8.5 or higher may petition for a 27-credit overload with Faculty Advisor consent.',
      'Course Add/Drop remains open for the first 10 instructional days of the semester without transcript notation.',
      'Up to two elective courses across the degree program may be designated as Audit (AU) prior to the mid-semester withdrawal deadline.',
    ],
    tags: ['credits', 'electives', 'add-drop', 'cgpa', 'handbook'],
    sourceDocument: 'Undergraduate_Academic_Handbook_2026.pdf',
    pageReference: 'Pages 14–16',
    bookmarked: false,
  },
  {
    id: 'kb-4',
    title: 'Central Library 24x7 Exam Week Hours & Reserve Borrowing Rules',
    category: 'Campus Notices',
    department: 'University Library Administration',
    documentCode: 'LIB/NOT/2026-052',
    lastUpdated: '2026-12-07',
    summary:
      'Extended overnight study zones, group discussion room bookings, and overdue book clearance ahead of finals.',
    content: [
      'From December 10 through December 22, 2026, Floors 1–3 of the Central Knowledge Library operate 24 hours a day for students carrying valid campus IDs.',
      'Reserve exam textbooks may be issued for 4-hour in-library slots. Overnight checkouts are paused during finals week.',
      'All overdue loans and fines must be settled by December 13, 2026 to avoid holds on Winter 2027 No-Dues clearance.',
    ],
    tags: ['library', 'study-hours', 'finals', 'no-dues'],
    sourceDocument: 'Library_Exam_Week_Circular_2026.pdf',
    pageReference: 'Pages 1–2',
    bookmarked: false,
  },
  {
    id: 'kb-5',
    title: 'Hostel Winter Break Stay Permission & Mess Rebate Application',
    category: 'Hostel & Campus Life',
    department: 'Dean of Student Welfare',
    documentCode: 'DSW/HST/2026-131',
    lastUpdated: '2026-12-03',
    summary:
      'Procedure for requesting winter vacation hostel retention, mess rebate filing (minimum 5 consecutive days), and key deposit.',
    content: [
      'Students vacating hostels for more than 5 consecutive days during Winter Break (Dec 23 – Jan 4) can apply for a mess rebate on the Hostel Portal at least 48 hours prior to departure.',
      'Students remaining on campus for research or hackathon projects must submit an advisor-endorsed Winter Stay Form by December 19, 2026.',
      'All personal valuables should be locked; room keys must be deposited with the block caretaker upon checkout.',
    ],
    tags: ['hostel', 'mess-rebate', 'winter-break', 'dsw'],
    sourceDocument: 'DSW_Hostel_Winter_Break_Guidelines.pdf',
    pageReference: 'Page 1',
    bookmarked: false,
  },
  {
    id: 'kb-6',
    title: 'Scholarship Renewal & Merit-Cum-Means Income Verification FAQ',
    category: 'Academic FAQs',
    department: 'Financial Aid & Scholarships Office',
    documentCode: 'FIN/SCH/2026-044',
    lastUpdated: '2026-11-26',
    summary:
      'CGPA maintenance thresholds, acceptable family income certificates, and disbursement schedules for annual merit scholarships.',
    content: [
      'Merit scholarship recipients must maintain a minimum SGPA of 8.0 and zero active disciplinary holds to qualify for automatic renewal.',
      'Merit-Cum-Means applicants must upload updated revenue-authority income certificates and parent ITR acknowledgments by January 10, 2027.',
      'Approved fee waivers are applied directly to the Finance Portal ledger prior to the second installment deadline.',
    ],
    tags: ['scholarship', 'financial-aid', 'fees', 'cgpa'],
    sourceDocument: 'Scholarship_Renewal_Handbook_2026.pdf',
    pageReference: 'Pages 4–5',
    bookmarked: false,
  },
  {
    id: 'kb-7',
    title: 'Summer 2027 Research & Industry Internship Credit Transfer Guide',
    category: 'Administrative',
    department: 'Training & Placement Cell',
    documentCode: 'CDC/INT/2026-041',
    lastUpdated: '2026-12-02',
    summary:
      'Eligibility for academic internship credits, faculty mentor mapping, and mandatory offer letter submission deadlines.',
    content: [
      'Pre-final year B.Tech students completing an 8-week verified summer internship (industry or external research institute) earn 2 mandatory academic credits in Semester 7.',
      'Internship Statement of Purpose and faculty recommendation requests for the Research Track close December 23, 2026.',
      'Students must attend the December 22 Career Development Center briefing for resume templates and portal compliance.',
    ],
    tags: ['internship', 'career', 'placement', 'credits'],
    sourceDocument: 'CDC_Summer_2027_Internship_Circular.pdf',
    pageReference: 'Pages 1–2',
    bookmarked: false,
  },
  {
    id: 'kb-8',
    title: 'Campus Wi-Fi (Eduroam), GPU Cluster Access & IT Helpdesk SLAs',
    category: 'Hostel & Campus Life',
    department: 'Center for Computing & Network Services',
    documentCode: 'CCNS/IT/2026-019',
    lastUpdated: '2026-11-29',
    summary:
      'Configuring Eduroam certificates, requesting academic GPU lab quotas for coursework/hackathons, and password recovery.',
    content: [
      'Students can authenticate up to 3 devices on CampusNet / Eduroam using their university credentials and the CCNS root certificate.',
      'Temporary GPU cluster allocations for CS390 Capstone and Winter AI Hackathon teams are provisioned within 24 hours of faculty or club coordinator approval.',
      'The IT Helpdesk (Ground Floor, Computing Center) operates 08:30 AM – 08:00 PM Monday–Saturday.',
    ],
    tags: ['wifi', 'it-helpdesk', 'gpu', 'eduroam'],
    sourceDocument: 'CCNS_Student_IT_Services_Guide.pdf',
    pageReference: 'Pages 2–3',
    bookmarked: false,
  },
];

export const INITIAL_ACTIVITY: ActivityItem[] = [
  {
    id: 'act-1',
    title: 'Exam schedule circular indexed',
    detail: 'Added 3 exam dates and Hall Ticket verification deadline',
    timestamp: '2h ago',
    type: 'notice',
    route: '/notices',
  },
  {
    id: 'act-2',
    title: 'Course feedback survey submitted',
    detail: 'Hall Ticket download unlocked on student portal',
    timestamp: '1d ago',
    type: 'deadline',
    route: '/events?tab=tasks&status=completed',
  },
  {
    id: 'act-3',
    title: 'Registration checklist saved',
    detail: 'Pinned document list for Winter 2027 enrollment',
    timestamp: '2d ago',
    type: 'knowledge',
    route: '/knowledge',
  },
  {
    id: 'act-4',
    title: 'Saved Winter AI Hackathon kickoff',
    detail: 'Dec 15 · 05:00 PM at Innovation Hub Auditorium',
    timestamp: '3d ago',
    type: 'event',
    route: '/events?tab=events',
  },
];

export const SUGGESTED_ASSISTANT_QUESTIONS = [
  'When is my next examination?',
  'What are the upcoming campus events?',
  'What documents are required for registration?',
  'Show my pending deadlines.',
];

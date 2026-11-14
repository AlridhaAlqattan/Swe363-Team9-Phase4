// ---------------------------------------------------------------------------
// Seed data that mirrors the Figma design. The API layer (src/api/index.js)
// copies this into localStorage on first load, so edits survive a refresh.
// When the back-end is ready, this file is no longer needed.
// ---------------------------------------------------------------------------

// The design is pinned to 10 Oct 2026 ("Reports this week · 7–10 October").
// Keeping a fixed "today" makes the demo match the design. Swap for
// `new Date()` once real data comes from the server.
export const APP_TODAY = new Date('2026-10-10T12:00:00');

export const ROLES = ['Reporter', 'Technician', 'Administrator'];
export const USER_STATUSES = ['Active', 'Inactive'];
export const BUILDING_CATEGORIES = ['Civic office', 'Community', 'Residential', 'Recreation', 'Operations'];
export const PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];
export const REPORT_STATUSES = ['New', 'Assigned', 'In progress', 'Resolved'];

export const ROLE_HINTS = {
  Reporter: 'Can submit and follow maintenance reports.',
  Technician: 'Can accept and resolve assigned reports.',
  Administrator: 'Full access to users, buildings and reports.',
};

export const STATUS_HINTS = {
  New: 'Waiting for triage. A technician is optional.',
  Assigned: 'Requires a technician assignment.',
  'In progress': 'Requires a technician assignment.',
  Resolved: 'Closes the report. The reporter can rate the service.',
};

export const seedBuildings = [
  { id: 'bld-1', name: 'Housing Dep.', number: 'B-15', category: 'Civic office', contactId: 'U-002', updatedBy: 'U-008', updatedAt: '2026-09-02T10:00:00' },
  { id: 'bld-2', name: 'Library', number: 'B-9', category: 'Community', contactId: 'U-001', updatedBy: 'U-008', updatedAt: '2026-09-02T10:00:00' },
  { id: 'bld-3', name: 'Administrations Building', number: 'B-11', category: 'Residential', contactId: 'U-005', updatedBy: 'U-008', updatedAt: '2026-09-02T10:00:00' },
  { id: 'bld-4', name: 'College of Computing and Math', number: 'B-22', category: 'Recreation', contactId: 'U-006', updatedBy: 'U-008', updatedAt: '2026-09-02T10:00:00' },
  { id: 'bld-5', name: 'Student Mall', number: 'B-57', category: 'Operations', contactId: 'U-008', updatedBy: 'U-008', updatedAt: '2026-09-02T10:00:00' },
  { id: 'bld-6', name: '841', number: 'B-841', category: 'Community', contactId: 'U-002', updatedBy: 'U-008', updatedAt: '2026-09-02T10:00:00' },
  { id: 'bld-7', name: '833', number: 'B-833', category: 'Civic office', contactId: 'U-008', updatedBy: 'U-008', updatedAt: '2026-09-02T10:00:00' },
];

export const seedUsers = [
  { id: 'U-001', firstName: 'Maya', lastName: 'Patel', email: 'maya.patel@kfupm.edu.sa', phone: '+966 593 009292', role: 'Reporter', buildingId: 'bld-2', status: 'Active', registeredAt: '2026-09-12T09:00:00', lastSignIn: '2026-10-10T08:42:00' },
  { id: 'U-002', firstName: 'Noah', lastName: 'Williams', email: 'noah.williams@kfupm.edu.sa', phone: '+966 551 204118', role: 'Reporter', buildingId: 'bld-1', status: 'Active', registeredAt: '2026-09-12T09:30:00', lastSignIn: '2026-10-09T14:10:00' },
  { id: 'U-003', firstName: 'Liam', lastName: 'Chen', email: 'liam.chen@kfupm.edu.sa', phone: '+966 554 771230', role: 'Technician', buildingId: null, status: 'Active', registeredAt: '2026-09-01T08:00:00', lastSignIn: '2026-10-10T07:55:00' },
  { id: 'U-004', firstName: 'Sofia', lastName: 'Reyes', email: 'sofia.reyes@kfupm.edu.sa', phone: '+966 556 118844', role: 'Technician', buildingId: null, status: 'Active', registeredAt: '2026-09-01T08:15:00', lastSignIn: '2026-10-10T09:05:00' },
  { id: 'U-005', firstName: 'Olivia', lastName: 'Brown', email: 'olivia.brown@kfupm.edu.sa', phone: '+966 559 640021', role: 'Reporter', buildingId: 'bld-3', status: 'Active', registeredAt: '2026-09-15T11:00:00', lastSignIn: '2026-10-08T12:20:00' },
  { id: 'U-006', firstName: 'Emma', lastName: 'Wilson', email: 'emma.wilson@kfupm.edu.sa', phone: '+966 550 932277', role: 'Reporter', buildingId: 'bld-4', status: 'Inactive', registeredAt: '2026-09-03T10:40:00', lastSignIn: '2026-09-23T16:00:00' },
  { id: 'U-007', firstName: 'James', lastName: 'Okafor', email: 'james.okafor@kfupm.edu.sa', phone: '+966 553 447190', role: 'Technician', buildingId: null, status: 'Inactive', registeredAt: '2026-09-01T08:30:00', lastSignIn: '2026-09-30T13:45:00' },
  { id: 'U-008', firstName: 'Alex', lastName: 'Carter', email: 'alex.carter@kfupm.edu.sa', phone: '+966 557 000101', role: 'Administrator', buildingId: null, status: 'Active', registeredAt: '2026-08-25T08:00:00', lastSignIn: '2026-10-10T08:00:00' },
  { id: 'demo-reporter', firstName: 'Abdulrahman', lastName: 'Alawfi', email: 'Abdulrahman.Alawfi@kfupm.edu.sa', phone: '+966 500 000000', role: 'Reporter', buildingId: null, status: 'Active', registeredAt: '2026-11-01T09:00:00', lastSignIn: '2026-11-14T08:00:00',
},
];

export const seedReports = [
  {
    id: 'R-1042', title: 'Water leak in reading room',
    description: 'Water is dripping from the ceiling near the east reading room windows. The affected area has been cordoned off. Inspect the pipework above the ceiling before reopening the room.',
    priority: 'High', status: 'New', reporterId: 'U-001', buildingId: 'bld-2', location: 'East reading room', technicianId: null,
    submittedAt: '2026-10-10T08:35:00', photoName: 'reading-room-leak.jpg',
    original: { priority: 'High', status: 'New' },
    activity: [{ at: '2026-10-10T08:35:00', text: 'Submitted by Maya Patel' }],
  },
  {
    id: 'R-1041', title: 'Fire door does not close',
    description: 'The fire door on the ground floor corridor stays open and does not latch.',
    priority: 'Critical', status: 'Assigned', reporterId: 'U-002', buildingId: 'bld-1', location: 'Ground floor corridor', technicianId: 'U-004',
    submittedAt: '2026-10-09T15:20:00', photoName: null,
    original: { priority: 'Critical', status: 'New' },
    activity: [{ at: '2026-10-09T15:20:00', text: 'Submitted by Noah Williams' }, { at: '2026-10-09T16:02:00', text: 'Assigned to Sofia Reyes' }],
  },
  {
    id: 'R-1040', title: 'Lift stops on second floor',
    description: 'The main lift stops at the second floor and the doors do not open for about a minute.',
    priority: 'High', status: 'In progress', reporterId: 'U-005', buildingId: 'bld-4', location: 'Main lift', technicianId: 'U-003',
    submittedAt: '2026-10-09T09:10:00', photoName: null,
    original: { priority: 'High', status: 'New' },
    activity: [{ at: '2026-10-09T09:10:00', text: 'Submitted by Olivia Brown' }, { at: '2026-10-09T10:00:00', text: 'Accepted by Liam Chen' }],
  },
  {
    id: 'R-1039', title: 'Changing room light flickers',
    description: 'Ceiling light in the changing room flickers constantly.',
    priority: 'Medium', status: 'Assigned', reporterId: 'U-006', buildingId: 'bld-3', location: 'Changing room', technicianId: 'U-004',
    submittedAt: '2026-10-08T13:00:00', photoName: null,
    original: { priority: 'Medium', status: 'New' },
    activity: [{ at: '2026-10-08T13:00:00', text: 'Submitted by Emma Wilson' }],
  },
  {
    id: 'R-1038', title: 'Loading bay drain blocked',
    description: 'The loading bay drain is blocked; water can not flow.',
    priority: 'High', status: 'New', reporterId: 'U-008', buildingId: 'bld-5', location: 'Restaurants area', technicianId: null,
    submittedAt: '2026-10-08T10:30:00', photoName: null,
    original: { priority: 'High', status: 'New' },
    activity: [{ at: '2026-10-08T10:30:00', text: 'Submitted by Alex Carter' }],
  },
  {
    id: 'R-1037', title: 'Meeting room heating fault',
    description: 'Heating in meeting room 2 does not turn on.',
    priority: 'Medium', status: 'Assigned', reporterId: 'U-002', buildingId: 'bld-1', location: 'Meeting room 2', technicianId: 'U-003',
    submittedAt: '2026-10-07T11:45:00', photoName: null,
    original: { priority: 'Medium', status: 'New' },
    activity: [{ at: '2026-10-07T11:45:00', text: 'Submitted by Noah Williams' }],
  },
  {
    id: 'R-1036', title: 'Entrance handle is loose',
    description: 'The handle on the main entrance door is loose.',
    priority: 'Low', status: 'Resolved', reporterId: 'U-001', buildingId: 'bld-6', location: 'Main entrance', technicianId: 'U-004',
    submittedAt: '2026-10-07T08:05:00', photoName: null,
    original: { priority: 'Low', status: 'New' },
    activity: [{ at: '2026-10-07T08:05:00', text: 'Submitted by Maya Patel' }, { at: '2026-10-08T09:30:00', text: 'Resolved by Sofia Reyes' }],
  },
];

// Illustrative statistics (the design labels them as sample data).
export const sampleStatistics = {
  '2026-09': {
    label: '01–30 Sep 2026',
    monthName: 'September',
    prevMonthName: 'August',
    received: 124, receivedDelta: 12,
    resolved: 91,
    meanResolutionDays: 3.2, meanResolutionDelta: -0.9,
    openAtMonthEnd: 33, openNew: 12, openWithTechnicians: 21,
    weeklyVolume: [
      { label: '01–07 Sep', received: 26, resolved: 18 },
      { label: '08–14 Sep', received: 34, resolved: 25 },
      { label: '15–21 Sep', received: 29, resolved: 22 },
      { label: '22–30 Sep', received: 35, resolved: 26 },
    ],
    priority: { Critical: 8, High: 28, Medium: 62, Low: 26 },
    status: { Resolved: 91, Assigned: 14, 'In progress': 7, New: 12 },
    resolutionWeekly: [4.1, 3.4, 3.0, 2.4],
    technicians: [
      { name: 'Liam Chen', open: 12, resolved: 46, availability: 'Active' },
      { name: 'Sofia Reyes', open: 9, resolved: 45, availability: 'Active' },
      { name: 'James Okafor', open: 0, resolved: 0, availability: 'Inactive' },
    ],
  },
  '2026-08': {
    label: '01–31 Aug 2026',
    monthName: 'August',
    prevMonthName: 'July',
    received: 112, receivedDelta: -4,
    resolved: 79,
    meanResolutionDays: 4.1, meanResolutionDelta: 0.3,
    openAtMonthEnd: 33, openNew: 10, openWithTechnicians: 23,
    weeklyVolume: [
      { label: '01–07 Aug', received: 24, resolved: 17 },
      { label: '08–14 Aug', received: 30, resolved: 21 },
      { label: '15–21 Aug', received: 27, resolved: 19 },
      { label: '22–31 Aug', received: 31, resolved: 22 },
    ],
    priority: { Critical: 6, High: 25, Medium: 58, Low: 23 },
    status: { Resolved: 79, Assigned: 16, 'In progress': 7, New: 10 },
    resolutionWeekly: [4.6, 4.2, 3.9, 3.7],
    technicians: [
      { name: 'Liam Chen', open: 11, resolved: 38, availability: 'Active' },
      { name: 'Sofia Reyes', open: 9, resolved: 33, availability: 'Active' },
      { name: 'James Okafor', open: 3, resolved: 8, availability: 'Inactive' },
    ],
  },
};

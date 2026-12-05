// ---------------------------------------------------------------------------
// Fixed option lists and the sample statistics.
// Users, buildings, reports and notifications live in MongoDB — their starting
// data is in server/src/seed/seedData.js (load it with `npm run seed`).
// ---------------------------------------------------------------------------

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

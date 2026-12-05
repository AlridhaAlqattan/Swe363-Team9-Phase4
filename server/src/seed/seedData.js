// Starting data for the database: the same users and buildings the front end
// used as sample data, so existing reports (still in the browser) keep matching
// their reporter, technician and building IDs.

export const DEMO_PASSWORD = 'admin123';

export const users = [
  { _id: 'U-001', firstName: 'Maya', lastName: 'Patel', email: 'maya.patel@kfupm.edu.sa', phone: '+966 593 009292', role: 'Reporter', buildingId: 'bld-2', status: 'Active', registeredAt: '2026-09-12T09:00:00+03:00', lastSignIn: '2026-10-10T08:42:00+03:00' },
  { _id: 'U-002', firstName: 'Noah', lastName: 'Williams', email: 'noah.williams@kfupm.edu.sa', phone: '+966 551 204118', role: 'Reporter', buildingId: 'bld-1', status: 'Active', registeredAt: '2026-09-12T09:30:00+03:00', lastSignIn: '2026-10-09T14:10:00+03:00' },
  { _id: 'U-003', firstName: 'Liam', lastName: 'Chen', email: 'liam.chen@kfupm.edu.sa', phone: '+966 554 771230', role: 'Technician', buildingId: null, status: 'Active', registeredAt: '2026-09-01T08:00:00+03:00', lastSignIn: '2026-10-10T07:55:00+03:00' },
  { _id: 'U-004', firstName: 'Sofia', lastName: 'Reyes', email: 'sofia.reyes@kfupm.edu.sa', phone: '+966 556 118844', role: 'Technician', buildingId: null, status: 'Active', registeredAt: '2026-09-01T08:15:00+03:00', lastSignIn: '2026-10-10T09:05:00+03:00' },
  { _id: 'U-005', firstName: 'Olivia', lastName: 'Brown', email: 'olivia.brown@kfupm.edu.sa', phone: '+966 559 640021', role: 'Reporter', buildingId: 'bld-3', status: 'Active', registeredAt: '2026-09-15T11:00:00+03:00', lastSignIn: '2026-10-08T12:20:00+03:00' },
  { _id: 'U-006', firstName: 'Emma', lastName: 'Wilson', email: 'emma.wilson@kfupm.edu.sa', phone: '+966 550 932277', role: 'Reporter', buildingId: 'bld-4', status: 'Inactive', registeredAt: '2026-09-03T10:40:00+03:00', lastSignIn: '2026-09-23T16:00:00+03:00' },
  { _id: 'U-007', firstName: 'James', lastName: 'Okafor', email: 'james.okafor@kfupm.edu.sa', phone: '+966 553 447190', role: 'Technician', buildingId: null, status: 'Inactive', registeredAt: '2026-09-01T08:30:00+03:00', lastSignIn: '2026-09-30T13:45:00+03:00' },
  { _id: 'U-008', firstName: 'Alex', lastName: 'Carter', email: 'alex.carter@kfupm.edu.sa', phone: '+966 557 000101', role: 'Administrator', buildingId: null, status: 'Active', registeredAt: '2026-08-25T08:00:00+03:00', lastSignIn: '2026-10-10T08:00:00+03:00' },
  { _id: 'demo-reporter', firstName: 'Abdulrahman', lastName: 'Alawfi', email: 'abdulrahman.alawfi@kfupm.edu.sa', phone: '+966 500 000000', role: 'Reporter', buildingId: null, status: 'Active', registeredAt: '2026-11-01T09:00:00+03:00', lastSignIn: '2026-11-14T08:00:00+03:00' },
];

export const buildings = [
  { _id: 'bld-1', name: 'Housing Dep.', number: 'B-15', category: 'Civic office', contactId: 'U-002', updatedBy: 'U-008' },
  { _id: 'bld-2', name: 'Library', number: 'B-9', category: 'Community', contactId: 'U-001', updatedBy: 'U-008' },
  { _id: 'bld-3', name: 'Administrations Building', number: 'B-11', category: 'Residential', contactId: 'U-005', updatedBy: 'U-008' },
  { _id: 'bld-4', name: 'College of Computing and Math', number: 'B-22', category: 'Recreation', contactId: 'U-006', updatedBy: 'U-008' },
  { _id: 'bld-5', name: 'Student Mall', number: 'B-57', category: 'Operations', contactId: 'U-008', updatedBy: 'U-008' },
  { _id: 'bld-6', name: '841', number: 'B-841', category: 'Community', contactId: 'U-002', updatedBy: 'U-008' },
  { _id: 'bld-7', name: '833', number: 'B-833', category: 'Civic office', contactId: 'U-008', updatedBy: 'U-008' },
];

// Reports are dated relative to when you run the seed, so the demo always has
// recent activity ("this week"). `h` = hours before seeding.
// R-1031 … R-1035 belong to the demo reporter account (Abdulrahman Alawfi).
export const reports = [
  {
    _id: 'R-1042', title: 'Water leak in reading room', category: 'Plumbing',
    description: 'Water is dripping from the ceiling near the east reading room windows. The affected area has been cordoned off. Inspect the pipework above the ceiling before reopening the room.',
    priority: 'High', status: 'New', reporterId: 'U-001', buildingId: 'bld-2', location: 'East reading room', technicianId: null,
    h: 2, photo: '/images/reading-room-leak.jpg', photoName: 'reading-room-leak.jpg',
    original: { priority: 'High', status: 'New' },
    activity: [{ h: 2, text: 'Submitted by Maya Patel' }],
  },
  {
    _id: 'R-1041', title: 'Fire door does not close', category: 'Safety',
    description: 'The fire door on the ground floor corridor stays open and does not latch.',
    priority: 'Critical', status: 'Assigned', reporterId: 'U-002', buildingId: 'bld-1', location: 'Ground floor corridor', technicianId: 'U-004',
    h: 19, original: { priority: 'Critical', status: 'New' },
    activity: [{ h: 19, text: 'Submitted by Noah Williams' }, { h: 18, text: 'Assigned to Sofia Reyes by Alex Carter' }],
  },
  {
    _id: 'R-1040', title: 'Lift stops on second floor', category: 'Electrical',
    description: 'The main lift stops at the second floor and the doors do not open for about a minute.',
    priority: 'High', status: 'In progress', reporterId: 'U-005', buildingId: 'bld-4', location: 'Main lift', technicianId: 'U-003',
    h: 27, original: { priority: 'High', status: 'New' },
    activity: [{ h: 27, text: 'Submitted by Olivia Brown' }, { h: 26, text: 'Accepted by Liam Chen' }, { h: 24, text: 'Work started by Liam Chen' }],
  },
  {
    _id: 'R-1039', title: 'Changing room light flickers', category: 'Electrical',
    description: 'Ceiling light in the changing room flickers constantly.',
    priority: 'Medium', status: 'Assigned', reporterId: 'U-006', buildingId: 'bld-3', location: 'Changing room', technicianId: 'U-004',
    h: 47, original: { priority: 'Medium', status: 'New' },
    activity: [{ h: 47, text: 'Submitted by Emma Wilson' }, { h: 40, text: 'Assigned to Sofia Reyes by Alex Carter' }],
  },
  {
    _id: 'R-1038', title: 'Loading bay drain blocked', category: 'Plumbing',
    description: 'The loading bay drain is blocked; water can not flow.',
    priority: 'High', status: 'New', reporterId: 'U-008', buildingId: 'bld-5', location: 'Restaurants area', technicianId: null,
    h: 50, original: { priority: 'High', status: 'New' },
    activity: [{ h: 50, text: 'Submitted by Alex Carter' }],
  },
  {
    _id: 'R-1037', title: 'Meeting room heating fault', category: 'Air conditioning',
    description: 'Heating in meeting room 2 does not turn on.',
    priority: 'Medium', status: 'Assigned', reporterId: 'U-002', buildingId: 'bld-1', location: 'Meeting room 2', technicianId: 'U-003',
    h: 72, original: { priority: 'Medium', status: 'New' },
    activity: [{ h: 72, text: 'Submitted by Noah Williams' }, { h: 70, text: 'Assigned to Liam Chen by Alex Carter' }],
  },
  {
    _id: 'R-1036', title: 'Entrance handle is loose', category: 'Doors and windows',
    description: 'The handle on the main entrance door is loose.',
    priority: 'Low', status: 'Resolved', reporterId: 'U-001', buildingId: 'bld-6', location: 'Main entrance', technicianId: 'U-004',
    h: 76, original: { priority: 'Low', status: 'New' },
    activity: [{ h: 76, text: 'Submitted by Maya Patel' }, { h: 75, text: 'Accepted by Sofia Reyes' }, { h: 52, text: 'Resolved by Sofia Reyes' }],
  },
  {
    _id: 'R-1035', title: 'Hallway light not working', category: 'Electrical',
    description: 'One hallway light is flickering and goes out often.',
    priority: 'Low', status: 'New', reporterId: 'demo-reporter', buildingId: 'bld-6', location: '', technicianId: null,
    h: 96, original: { priority: 'Low', status: 'New' },
    activity: [{ h: 96, text: 'Submitted by Abdulrahman Alawfi' }],
  },
  {
    _id: 'R-1034', title: 'Water leak near library window', category: 'Plumbing',
    description: 'A small water leak is visible near the east windows.',
    priority: 'Medium', status: 'Assigned', reporterId: 'demo-reporter', buildingId: 'bld-2', location: '', technicianId: 'U-004',
    h: 120, original: { priority: 'Medium', status: 'New' },
    activity: [{ h: 120, text: 'Submitted by Abdulrahman Alawfi' }, { h: 100, text: 'Assigned to Sofia Reyes by Alex Carter' }],
  },
  {
    _id: 'R-1033', title: 'AC not cooling classroom', category: 'Air conditioning',
    description: 'The air conditioning in classroom 214 is not cooling.',
    priority: 'High', status: 'In progress', reporterId: 'demo-reporter', buildingId: 'bld-4', location: 'Classroom 214', technicianId: 'U-003',
    h: 140, original: { priority: 'High', status: 'New' },
    activity: [{ h: 140, text: 'Submitted by Abdulrahman Alawfi' }, { h: 130, text: 'Accepted by Liam Chen' }, { h: 120, text: 'Work started by Liam Chen' }],
  },
  {
    _id: 'R-1032', title: 'Entrance door handle feels loose', category: 'Doors and windows',
    description: 'The entrance door handle feels loose and needs repair.',
    priority: 'Low', status: 'Resolved', reporterId: 'demo-reporter', buildingId: 'bld-3', location: 'Entrance', technicianId: 'U-004',
    h: 160, original: { priority: 'Low', status: 'New' },
    activity: [{ h: 160, text: 'Submitted by Abdulrahman Alawfi' }, { h: 150, text: 'Accepted by Sofia Reyes' }, { h: 130, text: 'Resolved by Sofia Reyes' }],
  },
  {
    _id: 'R-1031', title: 'Fire door near exit does not close', category: 'Safety',
    description: 'The fire door near the ground-floor exit is not closing properly.',
    priority: 'Critical', status: 'Resolved', reporterId: 'demo-reporter', buildingId: 'bld-1', location: 'Ground-floor exit', technicianId: 'U-003',
    h: 190, original: { priority: 'Critical', status: 'New' },
    activity: [{ h: 190, text: 'Submitted by Abdulrahman Alawfi' }, { h: 188, text: 'Accepted by Liam Chen' }, { h: 170, text: 'Resolved by Liam Chen' }, { h: 165, text: 'Rated 8/10 by Abdulrahman Alawfi' }],
    rating: { score: 8, comment: 'The technician fixed the door quickly.', h: 165 },
  },
];

export const notifications = [
  { userId: 'demo-reporter', reportId: 'R-1032', message: 'R-1032 is resolved. You can now rate the repair.', h: 130, read: false },
  { userId: 'demo-reporter', reportId: 'R-1033', message: 'R-1033 is now in progress.', h: 120, read: true },
  { userId: 'U-004', reportId: 'R-1041', message: 'R-1041 “Fire door does not close” was assigned to you.', h: 18, read: false },
];

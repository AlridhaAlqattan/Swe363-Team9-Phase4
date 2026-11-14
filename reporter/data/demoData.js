// Demo data is intentionally separate from the UI. Replace these exports with
// API data once the Node/Express + MongoDB backend is available.
export const buildings = [
  { id: 'b9', name: 'Library', number: 'B-9', category: 'Community' },
  { id: 'housing', name: 'Housing Dep.', number: 'H-01', category: 'Civic office' },
  { id: 'admin', name: 'Administrations Building', number: 'B-11', category: 'Residential' },
  { id: 'computing', name: 'College of Computing and Math', number: 'B-22', category: 'Recreation' },
  { id: 'mall', name: 'Student Mall', number: 'M-01', category: 'Operations' },
  { id: '841', name: '841', number: 'B-841', category: 'Community' },
  { id: '833', name: '833', number: 'B-833', category: 'Civic office' },
]

export const issueCategories = [
  'Air conditioning',
  'Electrical',
  'Plumbing',
  'Doors and windows',
  'Furniture',
  'Cleaning',
  'Safety',
  'Other',
]

export const priorities = ['Critical', 'High', 'Medium', 'Low']
export const statuses = ['New', 'Assigned', 'In progress', 'Resolved', 'Rated']

export const reporter = { id: 'demo-reporter', name: 'Abdulrahman Alawfi', role: 'Reporter' }

// Sample reports only; never presented as live KFUPM maintenance records.
export const demoReports = [
  { id: 'R-1041', userId: 'demo-reporter', title: 'Fire door does not close', buildingId: 'housing', category: 'Safety', priority: 'Critical', description: 'The fire door near the ground-floor exit is not closing properly.', status: 'Rated', createdAt: '2026-11-11T11:00:00.000Z', updatedAt: '2026-11-12T08:00:00.000Z', photo: null, rating: { score: 8, comment: 'The technician fixed the door quickly.', date: '2026-11-12T08:00:00.000Z' } },
  { id: 'R-1036', userId: 'demo-reporter', title: 'Entrance handle is loose', buildingId: 'admin', category: 'Doors and windows', priority: 'Low', description: 'The entrance door handle feels loose and needs repair.', status: 'Resolved', createdAt: '2026-11-10T09:15:00.000Z', updatedAt: '2026-11-11T13:20:00.000Z', photo: null, rating: null },
  { id: 'R-1027', userId: 'demo-reporter', title: 'AC not cooling classroom', buildingId: 'computing', category: 'Air conditioning', priority: 'High', description: 'The air conditioning in classroom 214 is not cooling.', status: 'In progress', createdAt: '2026-11-09T10:30:00.000Z', updatedAt: '2026-11-10T12:15:00.000Z', photo: null, rating: null },
  { id: 'R-1026', userId: 'demo-reporter', title: 'Water leak near library window', buildingId: 'b9', category: 'Plumbing', priority: 'Medium', description: 'A small water leak is visible near the east windows.', status: 'Assigned', createdAt: '2026-11-08T07:10:00.000Z', updatedAt: '2026-11-09T08:10:00.000Z', photo: null, rating: null },
  { id: 'R-1024', userId: 'demo-reporter', title: 'Hallway light not working', buildingId: '841', category: 'Electrical', priority: 'Low', description: 'One hallway light is flickering and goes out often.', status: 'New', createdAt: '2026-11-07T06:40:00.000Z', updatedAt: '2026-11-07T06:40:00.000Z', photo: null, rating: null },
]

export const initialNotifications = [
  { id: 'initial-1', reportId: 'R-1036', message: 'R-1036 is resolved. You can now rate the repair.', createdAt: '2026-11-11T13:20:00.000Z', read: false },
  { id: 'initial-2', reportId: 'R-1027', message: 'R-1027 is now in progress.', createdAt: '2026-11-10T12:15:00.000Z', read: true },
]

export function findBuilding(buildingId) {
  return buildings.find((building) => building.id === buildingId)
}

export function formatDate(value) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value))
}

export function isThisWeek(value) {
  const date = new Date(value)
  const now = new Date()
  const start = new Date(now)
  const mondayOffset = (start.getDay() + 6) % 7
  start.setDate(start.getDate() - mondayOffset)
  start.setHours(0, 0, 0, 0)
  return date >= start && date <= now
}

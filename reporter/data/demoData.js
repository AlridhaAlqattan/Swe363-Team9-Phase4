// Fixed option lists and small helpers for the reporter pages.
// Buildings, reports and notifications now come from the API (MongoDB) through
// ReporterContext — see reporter/context/ReporterContext.jsx.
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

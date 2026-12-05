// Fixed option lists used by the management forms.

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

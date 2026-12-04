import { ISSUE_CATEGORIES, PRIORITIES } from '../constants.js';

export function validateReportInput(body) {
  const b = body || {};
  const errors = {};
  if (typeof b.title !== 'string' || b.title.trim().length < 4 || b.title.trim().length > 100) errors.title = 'Enter a title between 4 and 100 characters.';
  if (!ISSUE_CATEGORIES.includes(b.category)) errors.category = 'Please select an issue category.';
  if (!PRIORITIES.includes(b.priority)) errors.priority = 'Please select a priority.';
  if (typeof b.buildingId !== 'string' || !b.buildingId.trim()) errors.buildingId = 'Choose a building.';
  if (b.description != null && (typeof b.description !== 'string' || b.description.trim().length > 800)) errors.description = 'Description must be text of 800 characters or fewer.';
  if (b.location != null && (typeof b.location !== 'string' || b.location.trim().length > 120)) errors.location = 'Location must be text of 120 characters or fewer.';
  return errors;
}

export function validateRatingInput(body) {
  const { score, comment } = body || {};
  const errors = {};
  if (!Number.isInteger(score) || score < 0 || score > 10) errors.score = 'Please select an integer rating between 0 and 10.';
  if (comment != null && (typeof comment !== 'string' || comment.trim().length > 500)) errors.comment = 'Comment must be text of 500 characters or fewer.';
  return errors;
}

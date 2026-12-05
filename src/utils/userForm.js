import { isValidEmail } from './format.js';

// Short messages for the error banner when exactly one field is wrong.
export const USER_ERROR_SUMMARY = {
  firstName: 'Enter a first name.',
  lastName: 'Enter a last name.',
  email: 'Enter a valid email address.',
  phone: 'Enter a valid phone number.',
  role: 'Choose a role.',
  status: 'Choose an account status.',
  password: 'Enter a valid temporary password.',
  confirmPassword: 'Make sure both passwords match.',
};

// Same rule as the server: at least 8 characters with a letter and a number.
export function passwordProblem(password) {
  if (!password) return 'Enter a temporary password.';
  if (password.length > 72) return 'Use at most 72 characters.';
  if (password.length < 8) return 'Use at least 8 characters.';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return 'Use at least one letter and one number.';
  return null;
}

// Checks the account fields. With { withPassword: true } it also checks the
// temporary password (used when adding a user).
export function validateUser(v, { withPassword = false } = {}) {
  const e = {};
  if (!v.firstName.trim()) e.firstName = 'Enter a first name.';
  if (!v.lastName.trim()) e.lastName = 'Enter a last name.';
  if (!v.email.trim()) e.email = 'Enter an email address.';
  else if (!isValidEmail(v.email)) e.email = 'Enter a complete email, such as maya.patel@kfupm.edu.sa.';
  if (v.phone.trim() && !/^\+?[\d\s-]{8,16}$/.test(v.phone.trim())) e.phone = 'Use digits only, such as +966 5X XXX XXXX.';
  if (!v.role) e.role = 'Choose a role.';
  if (!v.status) e.status = 'Choose an account status.';
  if (withPassword) {
    const problem = passwordProblem(v.password);
    if (problem) e.password = problem;
    else if (v.confirmPassword !== v.password) e.confirmPassword = 'The passwords don’t match.';
  }
  return e;
}

// Banner text: client checks get the short summary; server messages are shown as they are.
export function errorSummary(errors) {
  const [key, msg] = Object.entries(errors)[0] || [];
  if (!msg) return '';
  return /such as|^Enter|^Choose|^Use |match/.test(msg) ? USER_ERROR_SUMMARY[key] || msg : msg;
}

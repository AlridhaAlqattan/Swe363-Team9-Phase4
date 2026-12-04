// An error with an HTTP status. `fieldErrors` maps form fields to messages
// (or, for duplicate buildings, to the clashing building) for the front end.
export class HttpError extends Error {
  constructor(status, message, fieldErrors) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

// Turns Mongoose validation errors into { field: message }.
export function validationFieldErrors(err) {
  const fieldErrors = {};
  for (const [field, e] of Object.entries(err?.errors || {})) {
    fieldErrors[field] = e.name === 'CastError' ? `Invalid value for ${field}.` : e.message;
  }
  return fieldErrors;
}

// Runs a document's schema checks and returns { field: message } ({} when valid).
export async function checkDocument(doc) {
  try {
    await doc.validate();
    return {};
  } catch (err) {
    if (err?.name !== 'ValidationError') throw err;
    return validationFieldErrors(err);
  }
}

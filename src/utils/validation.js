/**
 * Validation Utility Functions
 * Pure, testable validation helpers used by forms (e.g., Notes form).
 */

/**
 * Validates study note form fields.
 * @param {{ title?: string, content?: string, course?: string }} fields
 * @returns {{ title?: string, content?: string, course?: string }} errors object
 */
export function validateNoteForm({ title = '', content = '', course = '' }) {
  const errors = {};
  const trimmedTitle = String(title).trim();
  const trimmedContent = String(content).trim();

  if (!trimmedTitle) {
    errors.title = 'Please enter a note title.';
  } else if (trimmedTitle.length < 3) {
    errors.title = 'Title must be at least 3 characters long.';
  } else if (trimmedTitle.length > 100) {
    errors.title = 'Title must be 100 characters or fewer.';
  }

  if (!trimmedContent) {
    errors.content = 'Please write some note content.';
  } else if (trimmedContent.length < 10) {
    errors.content = 'Content must be at least 10 characters long.';
  }

  if (course !== undefined && course !== null && String(course).trim() === '') {
    errors.course = 'Please select a course.';
  }

  return errors;
}

/**
 * Checks whether a validation errors object has any errors.
 * @param {Record<string, string>} errors
 * @returns {boolean}
 */
export function hasFormErrors(errors) {
  return Boolean(errors && Object.keys(errors).length > 0);
}

/**
 * Validates student registration form fields.
 * @param {{ fullName?: string, email?: string, password?: string, confirmPassword?: string, track?: string, agreeTerms?: boolean }} fields
 * @returns {Record<string, string>}
 */
export function validateRegistrationForm({
  fullName = '',
  email = '',
  password = '',
  confirmPassword = '',
  track = '',
  agreeTerms = false,
}) {
  const errors = {};
  const trimmedName = String(fullName).trim();
  const trimmedEmail = String(email).trim();

  if (!trimmedName) {
    errors.fullName = 'Full name is required.';
  } else if (trimmedName.length < 3) {
    errors.fullName = 'Full name must be at least 3 characters.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!trimmedEmail) {
    errors.email = 'Email address is required.';
  } else if (!emailRegex.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  } else if (!/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    errors.password =
      'Password must include at least one uppercase letter and one number.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (!String(track).trim()) {
    errors.track = 'Please select a preferred learning track.';
  }

  if (!agreeTerms) {
    errors.agreeTerms = 'You must agree to the learning terms to register.';
  }

  return errors;
}

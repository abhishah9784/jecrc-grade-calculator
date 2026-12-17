export const ENROLLMENT_REGEX = /^\d{2}[A-Z]{4}\d{4}$/;

export function normalizeEnrollmentNo(value) {
  return String(value ?? '').trim().toUpperCase();
}

export function validateEnrollmentNo(value) {
  const normalized = normalizeEnrollmentNo(value);
  if (!normalized) {
    return 'Please enter your enrollment number.';
  }
  if (!ENROLLMENT_REGEX.test(normalized)) {
    return 'Format must be 2 digits + 4 letters + 4 digits (e.g. 24BCON0210).';
  }
  return null;
}

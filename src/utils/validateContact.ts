const EMAIL_LOCAL_REGEX = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/;
const EMAIL_DOMAIN_LABEL_REGEX = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/;
const EMAIL_TLD_REGEX = /^[A-Za-z]{2,63}$/;
const PHONE_ALLOWED_CHARS_REGEX = /^\+?[\d\s\-()]+$/;

export function isValidEmail(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 254) return false;
  if (/\s/.test(trimmed)) return false;

  const parts = trimmed.split('@');
  if (parts.length !== 2) return false;

  const [local, domain] = parts;
  if (!local || local.length > 64) return false;
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
    return false;
  }
  if (!EMAIL_LOCAL_REGEX.test(local)) return false;

  if (!domain || domain.length > 253 || !domain.includes('.')) return false;
  const labels = domain.split('.');
  if (labels.some((label) => !EMAIL_DOMAIN_LABEL_REGEX.test(label))) {
    return false;
  }
  const tld = labels[labels.length - 1];
  return EMAIL_TLD_REGEX.test(tld);
}

export function isValidPhoneNumber(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (!PHONE_ALLOWED_CHARS_REGEX.test(trimmed)) return false;

  const stripped = trimmed.replace(/[\s\-()]/g, '');
  const digits = stripped.startsWith('+') ? stripped.slice(1) : stripped;
  if (!/^\d+$/.test(digits)) return false;

  return digits.length >= 7 && digits.length <= 15;
}

export function isValidEmailOrPhone(value: string): boolean {
  return isValidEmail(value) || isValidPhoneNumber(value);
}

export function getContactValidationError(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Please enter a valid email address or WhatsApp number.';
  }
  if (isValidEmailOrPhone(trimmed)) {
    return null;
  }
  return 'Please enter a valid email address (e.g. name@domain.com) or phone/WhatsApp number (7–15 digits).';
}

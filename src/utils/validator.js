import { body, validationResult } from 'express-validator';

/**
 * Format phone number to WhatsApp JID format
 * Input: 08123456789, 628123456789, +628123456789
 * Output: 628123456789@s.whatsapp.net
 */
export function formatPhoneNumber(phone) {
  if (!phone) return '';
  // Ensure string and remove all non-numeric characters
  let cleaned = String(phone).trim().replace(/\D/g, '');

  // Convert leading 0 to 62 (Indonesia)
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.substring(1);
  }

  // Remove leading + if exists (already cleaned but just in case)
  if (cleaned.startsWith('+')) {
    cleaned = cleaned.substring(1);
  }

  return `${cleaned}@s.whatsapp.net`;
}

/**
 * Validate phone number format
 */
export function isValidPhone(phone) {
  if (!phone || (typeof phone !== 'string' && typeof phone !== 'number')) {
    return false;
  }
  const cleaned = String(phone).replace(/\D/g, '');
  // Must be between 10-15 digits
  return cleaned.length >= 10 && cleaned.length <= 15;
}

/**
 * Handle validation errors from express-validator
 */
export function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validation Error',
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
}

// Validation rules for checking number existence
export const checkNumberRules = [
  body('phone')
    .notEmpty()
    .withMessage('Phone number is required')
    .custom((value) => {
      if (!isValidPhone(value)) {
        throw new Error('Invalid phone number format. Must be between 10-15 digits.');
      }
      return true;
    }),
];

// Validation rules for sending text message
export const sendTextRules = [
  body('phone')
    .notEmpty()
    .withMessage('Phone number is required')
    .custom((value) => {
      if (!isValidPhone(value)) {
        throw new Error('Invalid phone number format. Must be between 10-15 digits.');
      }
      return true;
    }),
  body('message').notEmpty().withMessage('Message is required').isString().withMessage('Message must be a string'),
];

// Validation rules for sending image
export const sendImageRules = [
  body('phone')
    .notEmpty()
    .withMessage('Phone number is required')
    .custom((value) => {
      if (!isValidPhone(value)) {
        throw new Error('Invalid phone number format. Must be between 10-15 digits.');
      }
      return true;
    }),
  body('image').notEmpty().withMessage('Image URL or base64 is required'),
  body('caption').optional().isString().withMessage('Caption must be a string'),
];

// Validation rules for sending document
export const sendDocumentRules = [
  body('phone')
    .notEmpty()
    .withMessage('Phone number is required')
    .custom((value) => {
      if (!isValidPhone(value)) {
        throw new Error('Invalid phone number format. Must be between 10-15 digits.');
      }
      return true;
    }),
  body('document').notEmpty().withMessage('Document URL or base64 is required'),
  body('filename').notEmpty().withMessage('Filename is required').isString().withMessage('Filename must be a string'),
  body('mimetype').optional().isString().withMessage('Mimetype must be a string'),
];

export default {
  formatPhoneNumber,
  isValidPhone,
  handleValidation,
  checkNumberRules,
  sendTextRules,
  sendImageRules,
  sendDocumentRules,
};

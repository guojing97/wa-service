import express from 'express';
import messageController from '../controllers/messageController.js';
import { messageLimiter } from '../middlewares/rateLimiter.js';
import {
  checkNumberRules,
  sendTextRules,
  sendImageRules,
  sendDocumentRules,
  handleValidation,
} from '../utils/validator.js';

const router = express.Router();

// Apply message rate limiter to all message routes
router.use(messageLimiter);

// POST /api/message/check-number
router.post(
  '/check-number',
  checkNumberRules,
  handleValidation,
  (req, res, next) => messageController.checkNumber(req, res, next)
);

// POST /api/message/send-text
router.post(
  '/send-text',
  sendTextRules,
  handleValidation,
  (req, res, next) => messageController.sendText(req, res, next)
);

// POST /api/message/send-image
router.post(
  '/send-image',
  sendImageRules,
  handleValidation,
  (req, res, next) => messageController.sendImage(req, res, next)
);

// POST /api/message/send-document
router.post(
  '/send-document',
  sendDocumentRules,
  handleValidation,
  (req, res, next) => messageController.sendDocument(req, res, next)
);

export default router;

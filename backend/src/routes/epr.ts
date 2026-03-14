import { Router } from 'express';
import {
  listEPRs, getEPR, createEPRRecord, updateEPRRecord,
  getSummary, assistRemarks,
} from '../controllers/eprController';
import { validateCreateEPR, validateUpdateEPR } from '../middleware/validate';

const router = Router();

// Level 2A: Summary endpoint (must be before /:id)
router.get('/summary/:personId', getSummary);

// Level 2C: AI assist
router.post('/assist', assistRemarks);

router.get('/', listEPRs);
router.get('/:id', getEPR);
router.post('/', validateCreateEPR, createEPRRecord);
router.patch('/:id', validateUpdateEPR, updateEPRRecord);

export default router;

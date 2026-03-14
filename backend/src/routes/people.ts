import { Router } from 'express';
import { listPeople } from '../controllers/peopleController';

const router = Router();

router.get('/', listPeople);

export default router;

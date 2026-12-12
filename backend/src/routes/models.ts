import { Router } from 'express';
import { getModelByName } from '../controllers/modelController';

const router = Router();

router.get('/:name', getModelByName);

export default router;


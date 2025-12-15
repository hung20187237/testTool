import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settingsController';

const router = Router();

router.get('/:key', getSettings);
router.post('/:key', updateSettings);

export default router;

import { Router } from 'express';
import { getAccounts, addAccountManual, authCallback } from '../controllers/accountController';

const router = Router();

router.get('/', getAccounts);
router.post('/manual', addAccountManual);
router.post('/auth', authCallback);

export default router;

import { Router } from 'express';
import { getJobs, getJobDetails, createJob, updateJobStatus } from '../controllers/jobController';

const router = Router();

router.get('/', getJobs);
router.get('/:id', getJobDetails);
router.post('/', createJob);
router.patch('/:id/status', updateJobStatus);

export default router;

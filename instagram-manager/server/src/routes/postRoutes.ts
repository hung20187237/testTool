import { Router } from 'express';
import { getPosts, createPost, publishPostNow } from '../controllers/postController';

const router = Router();

router.get('/', getPosts);
router.post('/', createPost);
router.post('/:id/publish', publishPostNow);

export default router;

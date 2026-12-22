import { Router } from 'express';
import {
  addComment,
  createPost,
  deleteComment,
  deletePost,
  getAllPosts,
  getPostById,
  toggleLike,
  toggleSave,
  updatePost,
} from '../controllers/postController.js';
import { upload } from '../middleware/upload.js';

const router = Router();

router.route('/')
  .get(getAllPosts)
  .post(upload.single('image'), createPost);

router.route('/:id')
  .get(getPostById)
  .put(upload.single('image'), updatePost)
  .delete(deletePost);

router.patch('/:id/like', toggleLike);
router.patch('/:id/save', toggleSave);
router.post('/:id/comments', addComment);
router.delete('/:id/comments/:commentId', deleteComment);

export default router;

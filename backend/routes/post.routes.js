import express from 'express';
import { 
    createPost, 
    getPosts, 
    getPost, 
    updatePost, 
    deletePost, 
    uploadFile, 
    deleteFile 
} from '../controllers/post.controller.js';
import upload from '../middleware/upload.middleware.js';
// We use ensureAuthenticated to protect writes, but reads can be public
import { ensureAuthenticated } from '../middleware/auth.middleware.js'; 

const router = express.Router();

// -- Post Routes --
router.post('/', ensureAuthenticated, createPost);
router.get('/all-posts', getPosts);
router.get('/:slug', getPost);
router.put('/:slug', ensureAuthenticated, updatePost);
router.delete('/:slug', ensureAuthenticated, deletePost);

// -- File Routes --
// "file" matches the name attribute in the form data
router.post('/upload', ensureAuthenticated, upload.single('file'), uploadFile);
router.delete('/file/:id', ensureAuthenticated, deleteFile);

export default router;
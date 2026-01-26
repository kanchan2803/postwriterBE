import Post from '../models/post.model.js';
import { v2 as cloudinary } from 'cloudinary';

// 1. Create Post
export const createPost = async (req, res) => {
    try {
        const { title, slug, content, featuredImage, status, userId } = req.body;

        const post = await Post.create({
            title,
            slug,
            content,
            featuredImage, // This will be the ID/Filename returned from upload
            status,
            userId // Passed from frontend (or you can use req.user.id from middleware)
        });

        res.status(201).json(post);
    } catch (error) {
        console.log("Create Post Error:", error);
        res.status(500).json({ message: "Failed to create post", error: error.message });
    }
};

// 2. Get All Posts (Active)
export const getPosts = async (req, res) => {
    try {
        const posts = await Post.find({ status: 'active' });
        res.status(200).json({ documents: posts }); // "documents" matches Appwrite format
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch posts", error });
    }
};

// 3. Get Single Post
export const getPost = async (req, res) => {
    try {
        const { slug } = req.params;
        const post = await Post.findOne({ slug });
        if (!post) return res.status(404).json({ message: "Post not found" });
        
        res.status(200).json(post);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch post", error });
    }
};

// 4. Update Post
export const updatePost = async (req, res) => {
    try {
        const { slug } = req.params;
        // { new: true } returns the updated document
        const post = await Post.findOneAndUpdate({ slug }, req.body, { new: true }); 
        
        if (!post) return res.status(404).json({ message: "Post not found" });
        res.status(200).json(post);
    } catch (error) {
        res.status(500).json({ message: "Failed to update post", error });
    }
};

// 5. Delete Post
export const deletePost = async (req, res) => {
    try {
        const { slug } = req.params;
        const post = await Post.findOneAndDelete({ slug });
        if (!post) return res.status(404).json({ message: "Post not found" });
        
        res.status(200).json({ message: "Post deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Failed to delete post", error });
    }
};

// --- FILE HANDLING ---

// 6. Upload File
export const uploadFile = (req, res) => {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });
    // Return the filename as the "ID"
    res.status(200).json({ _id: req.file.filename });
};

// 7. Delete File
export const deleteFile = async (req, res) => {
    try {
        const { id } = req.params; // id is the cloudinary public_id
        const result = await cloudinary.uploader.destroy(id);
        
        if (result.result === 'ok') {
            res.status(200).json({ message: "File deleted" });
        } else {
            res.status(404).json({ message: "File not found or error deleting" });
        }
    } catch (error) {
        res.status(500).json({ message: "Delete file error", error });
    }
};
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
        // 1. Find the existing post first
        const oldPost = await Post.findOne({ slug });
        if (!oldPost) return res.status(404).json({ message: "Post not found" });

        // 2. Check if a new image is being uploaded
        // (If req.body.featuredImage is different from oldPost.featuredImage)
        if (req.body.featuredImage && req.body.featuredImage !== oldPost.featuredImage) {
            // Delete the OLD image from Cloudinary
            await cloudinary.uploader.destroy(oldPost.featuredImage);
        }

        // 3. Update the database
        const post = await Post.findOneAndUpdate({ slug }, req.body, { new: true });
    } catch (error) {
        res.status(500).json({ message: "Failed to update post", error });
    }
};

// 5. Delete Post
export const deletePost = async (req, res) => {
    try {
        const { slug } = req.params;
        
        // 1. Find the post to get the image ID
        const post = await Post.findOne({ slug });
        if (!post) return res.status(404).json({ message: "Post not found" });

        // 2. Delete image from Cloudinary
        if (post.featuredImage) {
            await cloudinary.uploader.destroy(post.featuredImage);
        }

        // 3. Delete post from MongoDB
        await Post.findOneAndDelete({ slug });
        
        res.status(200).json({ message: "Post and image deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Failed to delete post", error });
    }
};

// --- FILE HANDLING ---

// 6. Upload File
export const uploadFile = (req, res) => {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });
    // Returns the Cloudinary Public ID (e.g., "blog-app/file_name")
    res.status(200).json({ _id: req.file.filename });
};

// 7. Delete File
export const deleteFile = async (req, res) => {
    try {
        // Read from Query Param instead of URL param to handle slashes safeley
        // URL will look like: /posts/file?id=blog-app/xyz
        const { id } = req.query; 
        
        if (!id) return res.status(400).json({ message: "File ID required" });

        const result = await cloudinary.uploader.destroy(id);
        res.status(200).json({ message: "File deleted" });
    } catch (error) {
        res.status(500).json({ message: "Delete file error", error });
    }
};
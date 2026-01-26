import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    withCredentials: true
});

export class Service {
    async createPost({ title, slug, content, featuredImage, status, userId }) {
        try {
            const response = await api.post('/posts', {
                title, slug, content, featuredImage, status, userId
            });
            return response.data;
        } catch (error) {
            console.log("Service :: createPost :: error", error);
        }
    }

    async updatePost(slug, { title, content, featuredImage, status }) {
        try {
            const response = await api.put(`/posts/${slug}`, {
                title, content, featuredImage, status
            });
            return response.data;
        } catch (error) {
            console.log("Service :: updatePost :: error", error);
        }
    }

    async deletePost(slug) {
        try {
            await api.delete(`/posts/${slug}`);
            return true;
        } catch (error) {
            console.log("Service :: deletePost :: error", error);
            return false;
        }
    }

    async getPost(slug) {
        try {
            const response = await api.get(`/posts/${slug}`);
            return response.data;
        } catch (error) {
            console.log("Service :: getPost :: error", error);
            return false;
        }
    }

    async getPosts() {
        try {
            const response = await api.get('/posts');
            return response.data; // Backend returns { documents: [...] }
        } catch (error) {
            console.log("Service :: getPosts :: error", error);
            return false;
        }
    }

    async uploadFile(file) {
        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await api.post('/posts/uploads', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            return response.data; // Backend returns { $id: 'filename' }
        } catch (error) {
            console.log("Service :: uploadFile :: error", error);
            return false;
        }
    }

    async deleteFile(fileId) {
        try {
            const encodedId = encodeURIComponent(fileId);
            await api.delete(`/posts/file?id=${encodedId}`);
            return true;
        } catch (error) {
            console.log("Service :: deleteFile :: error", error);
            return false;
        }
    }

    getFilePreview(fileId) {
        if (!fileId) return "";
        const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
        // Construct Cloudinary URL
        return `https://res.cloudinary.com/${cloudName}/image/upload/${fileId}`;
    }
}

const service = new Service();
export default service;
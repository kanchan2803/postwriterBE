import axios from 'axios';

// Create a configured axios instance
const api = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL, 
    withCredentials: true // IMPORTANT: This allows cookies (your token) to be sent/received
});

export class AuthService {
    
    // 1. Create Account (Signup)
    async createAccount({ email, password, name }) {
        try {
            const response = await api.post('/auth/signup', { name, email, password });
            if (response.data.success) {
                // If signup is successful, we can automatically login or return user
                return this.login({ email, password });
            }
        } catch (error) {
            console.log("AuthService :: createAccount :: error", error.response?.data || error);
            throw error; // Throw so the UI can show the error message
        }
    }

    // 2. Login
    async login({ email, password }) {
        try {
            const response = await api.post('/auth/login', { email, password });
            if (response.data.success) {
                return response.data.userData;
            }
        } catch (error) {
            console.log("AuthService :: login :: error", error.response?.data || error);
            throw error;
        }
    }

    // 3. Get Current User (Load user on refresh)
    async getCurrentUser() {
        try {
            const response = await api.get('/auth/me');
            if (response.data.success) {
                // Transform MongoDB _id to $id if your components expect $id
                const user = response.data.user;
                return { ...user, $id: user._id }; 
            }
        } catch (error) {
            // It's normal to fail here if not logged in, so just return null
            console.log("AuthService :: getCurrentUser :: User is not logged in");
        }
        return null;
    }

    // 4. Logout
    async logout() {
        try {
            await api.post('/auth/logout');
        } catch (error) {
            console.log("AuthService :: logout :: error", error);
        }
    }
}

const authService = new AuthService();

export default authService;
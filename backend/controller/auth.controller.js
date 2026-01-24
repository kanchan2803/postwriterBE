import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const signup = async (req, res) => {
    try {
        console.log("Signup request body:", req.body);

        const { name, email, password } = req.body;

        const normalizedEmail = email.toLowerCase(); 

        const user = await User.findOne({ email: normalizedEmail });
        if (user) {
            return res.status(409).json({ message: "User already exists", success: false });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            name,
            email: normalizedEmail,
            password: hashedPassword
        });

        const token = jwt.sign(
            { email: newUser.email, id: newUser._id },
            process.env.JWT_SECRET,
            { expiresIn: "24h" }
        );

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 24 * 60 * 60 * 1000
        });

        res.status(201).json({
            message: "Signup Successful",
            success: true,
            userData: {
                $id: newUser._id,
                name: newUser.name,
                email: newUser.email
            },
            token
        });

    } catch (error) {
        console.log("Signup error:", error);
        res.status(500).json({ message: "Signup Error", error: error.message });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const normalizedEmail = email.toLowerCase();

        console.log("🔹 Login Attempt for:", normalizedEmail);

        // 1. Check User
        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            console.log("❌ User not found in DB");
            // Returning specific error for debugging (change back to generic later)
            return res.status(403).json({ message: "User not found", success: false });
        }

        // 2. Check Password
        console.log("🔹 User found. Comparing password...");
        const isMatch = await bcrypt.compare(password, user.password);
        
        if (!isMatch) {
            console.log("❌ Password did not match");
            return res.status(403).json({ message: "Invalid Password", success: false });
        }

        console.log("✅ Password Matched! generating token...");

        // --- DEBUGGING START ---
        if (!process.env.JWT_SECRET) {
            console.error("❌ FATAL ERROR: JWT_SECRET is undefined! Check your .env file.");
            return res.status(500).json({ message: "Server Misconfiguration: Missing Secret" });
        }
        // --- DEBUGGING END ---

        // 3. Generate Token
        const token = jwt.sign(
            { email: user.email, id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "24h" }
        );

        res.cookie('token', token, {
            httpOnly: true,// Prevents JavaScript from reading the cookie (Security)
            secure: process.env.NODE_ENV === 'production',// False on localhost, True on HTTPS
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', // 'lax' is better for localhost
            maxAge: 24 * 60 * 60 * 1000
        });
        console.log("✅ Cookie set. Sending response...");

        res.status(200).json({
            message: "Login Success",
            success: true,
            userData: {
                $id: user._id,
                name: user.name,
                email: user.email
            },
            token
        });
        console.log("login success in be")

    } catch (error) {
        console.log("Login error:", error);
        res.status(500).json({ message: "Login Error", error: error.message });
    }
};

export const getUser = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        if (!user) return res.status(404).json({ message: "User not found" });
        // Transform _id to $id for frontend
        const userData = { ...user.toObject(), $id: user._id };
        res.status(200).json({ success: true, user: userData });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
}

export const logout = (req, res) => {
    res.clearCookie('token');
    res.status(200).json({ message: "Logged out successfully" });
}
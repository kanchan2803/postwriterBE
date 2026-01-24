import jwt from 'jsonwebtoken';

export const ensureAuthenticated = (req, res, next) => {
    if (!req.cookies) {
        console.log("❌ No cookies found in request (Check cookie-parser)");
        return res.status(401).json({ message: "Unauthorized: No cookies" });
    }
    
    const token = req.cookies.token; // We stored it in a cookie named 'token'
    if (!token) {
        return res.status(401).json({ message: "Unauthorized, no token" });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Contains { email, id }
        next();
    } catch (err) {
        return res.status(401).json({ message: "Unauthorized, invalid token" });
    }
};
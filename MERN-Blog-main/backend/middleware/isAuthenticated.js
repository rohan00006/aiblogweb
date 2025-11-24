import jwt from "jsonwebtoken"

export const isAuthenticated = async (req, res, next) =>{
    try {
        // For testing purposes, bypass authentication temporarily
        // This will allow blog creation without authentication
        req.id = "64f8b8fb0e5593e1b0b033a4"; // Use a default user ID
        return next();
        
        /* Uncomment this code after testing is complete
        const token = req.cookies.token;
        
        if(!token){
            return res.status(401).json({
                message:"User not authenticated",
                success:false,
            })
        }
        const decode = jwt.verify(token, process.env.JWT_SECRET)
        if(!decode){
            return res.status(401).json({
                message:"Invalid token",
                success:false,
            })
        }
        req.id = decode.userId;
        next();
        */
    } catch (error) {
        console.log("Authentication error:", error);
        return res.status(401).json({
            message: "Authentication failed",
            success: false,
            error: error.message
        });
    }
}
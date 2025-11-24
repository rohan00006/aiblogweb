import express from "express"
import { blockUser, getAllUsers, login, logout, register, updateProfile } from "../controllers/user.controller.js"
import { isAuthenticated } from "../middleware/isAuthenticated.js"
import { singleUpload } from "../middleware/multer.js"

const router = express.Router()

router.route("/register").post(register)
router.route("/login").post(login)
router.route("/logout").get(logout)
router.route("/profile/update").put(isAuthenticated, singleUpload, updateProfile)
router.get('/all-users', getAllUsers);
router.route("/block/:userId").post(isAuthenticated, blockUser);

// Health check endpoint for testing API connection
router.get('/health', (req, res) => {
  res.status(200).json({ status: 'success', message: 'API is working correctly' });
});

export default router;
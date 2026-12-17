const express = require("express");
const router = express.Router();

const { registerUser, verifyEmail, loginUser, forgotPassword, verifyPasswordResetOtp, resetPassword, changePassword, getProfile } = require("../controllers/authController");
const registerValidation = require("../middleware/registerValidation");
const loginValidation = require("../middleware/loginValidation");
const authMiddleware = require("../middleware/authMiddleware");
const forgotPasswordValidation = require("../middleware/forgotPasswordValidation");
const resetPasswordValidation = require("../middleware/resetPasswordValidation");
const changePasswordValidation = require("../middleware/changePasswordValidation");



router.post('/register', registerValidation, registerUser);
router.post("/verify-email", verifyEmail);
router.post("/login", loginValidation, loginUser);
router.post("/forgot-password", forgotPasswordValidation, forgotPassword);
router.post("/verify-password-reset-otp", verifyPasswordResetOtp);
router.post("/reset-password", resetPasswordValidation, resetPassword);
router.post("/change-password", authMiddleware, changePasswordValidation, changePassword);


router.get("/profile", authMiddleware, getProfile);

module.exports = router;
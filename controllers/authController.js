const userModel = require("../model/userModel");
const bcrypt = require("bcrypt");
const otpGenerator = require("otp-generator");
const sendEmail = require("../utils/sendEmail");
const jwt = require("jsonwebtoken");
const brevo = require("@getbrevo/brevo");
const cloudinary = require("../config/cloudinary");

exports.registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await userModel.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(400).json({
        message: `User with Email: ${email} already exist`,
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const emailVerificationOtp = otpGenerator.generate(6, {
      digits: true,
      lowerCaseAlphabets: false,
      upperCaseAlphabets: false,
      specialChars: false,
    });

    const emailVerificationOtpExpires = new Date(Date.now() + 10 * 60 * 1000);

    const newUser = new userModel({
      name,
      email,
      password: hashedPassword,
      emailVerificationOtp,
      emailVerificationOtpExpires,
    });

    await newUser.save();

    await sendEmail(
      email,
      "Verify Your Supermart Account",
      `Your verification code is ${emailVerificationOtp}. It expires in 10 minutes.`,
    );

    return res.status(201).json({
      message:
        "Registration successful. Please check your email for your verification code.",
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

exports.verifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await userModel
      .findOne({ email })
      .select("+emailVerificationOtp +emailVerificationOtpExpires");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({
        message: "Email is already verified",
      });
    }

    if (user.emailVerificationOtp !== otp) {
      return res.status(400).json({
        message: "Invalid verification code",
      });
    }

    if (user.emailVerificationOtpExpires < new Date()) {
      return res.status(400).json({
        message: "Verification code has expired",
      });
    }

    user.isEmailVerified = true;

    user.emailVerificationOtp = undefined;
    user.emailVerificationOtpExpires = undefined;

    await user.save();

    return res.status(200).json({
      message: "Email verified successfully. Your account is now active.",
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await userModel
      .findOne({ email: email.trim().toLowerCase() })
      .select("+password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        message: "Please verify your email before logging in",
      });
    }

    // Compare entered password with hashed password
    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      },
    );

    return res.status(200).json({
      message: "Login successful",
      token: token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await userModel.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "Profile retrieved successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        location: user.location,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await userModel.findOne({ email: email.trim().toLowerCase() });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const passwordResetOtp = otpGenerator.generate(6, {
      digits: true,
      lowerCaseAlphabets: false,
      upperCaseAlphabets: false,
      specialChars: false,
    });

    const passwordResetOtpExpires = new Date(Date.now() + 2 * 60 * 1000);

    user.passwordResetOtp = passwordResetOtp;
    user.passwordResetOtpExpires = passwordResetOtpExpires;
    user.passwordResetOtpVerified = false;

    await user.save();

    await sendEmail(
      email,
      "Supermart Password Reset Code",
      `Your password reset code is ${passwordResetOtp}. It expires in 2 minutes.`,
    );

    return res.status(200).json({
      message:
        "Password reset code sent successfully. Please check your email.",
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

exports.verifyPasswordResetOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await userModel
      .findOne({ email: email.trim().toLowerCase() })
      .select("+passwordResetOtp +passwordResetOtpExpires");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (!user.passwordResetOtp) {
      return res.status(400).json({
        message: "No password reset code found. Please request a new code.",
      });
    }

    if (user.passwordResetOtp !== otp) {
      return res.status(400).json({
        message: "Invalid OTP",
      });
    }

    if (user.passwordResetOtpExpires < new Date()) {
      return res.status(400).json({
        message: "OTP has expired. Please request a new code.",
      });
    }

    user.passwordResetOtpVerified = true;

    await user.save();

    return res.status(200).json({
      message: "OTP verified successfully. You can now reset your password.",
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { email, password, confirmPassword } = req.body;

    const user = await userModel.findOne({ email: email.trim().toLowerCase() });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (!user.passwordResetOtpVerified) {
      return res.status(400).json({
        message: "Please verify your password reset OTP first",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        message: "Passwords do not match",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user.password = hashedPassword;

    // Clear password reset information
    user.passwordResetOtp = undefined;
    user.passwordResetOtpExpires = undefined;
    user.passwordResetOtpVerified = false;

    await user.save();

    return res.status(200).json({
      message:
        "Password reset successfully. You can now log in with your new password.",
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    const user = await userModel.findById(req.userId).select("+password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    if (!isPasswordCorrect) {
      return res.status(400).json({
        message: "Current password is incorrect",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "New passwords do not match",
      });
    }

    const isSamePassword = await bcrypt.compare(newPassword, user.password);

    if (isSamePassword) {
      return res.status(400).json({
        message: "New password must be different from current password",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword;

    await user.save();

    return res.status(200).json({
      message: "Password changed successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, email, phone, location } = req.body;

    const user = await userModel.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (email && email !== user.email) {
      const existingUser = await userModel.findOne({ email });

      if (existingUser) {
        return res.status(400).json({
          message: "Email is already in use",
        });
      }
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (phone) user.phone = phone;
    if (location) user.location = location;

    await user.save();

    return res.status(200).json({
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        location: user.location,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};


exports.uploadProfilePicture = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a profile picture"
            });
        }

        const user = await userModel.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const uploadResult = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: "Supermart/ProfilePictures",
                    resource_type: "image"
                },
                (error, result) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve(result);
                    }
                }
            );

            stream.end(req.file.buffer);
        });

        const oldPictureId = user.profilePictureId;

        user.profilePicture = uploadResult.secure_url;
        user.profilePictureId = uploadResult.public_id;

        await user.save();

        if (oldPictureId) {
            try {
                await cloudinary.uploader.destroy(oldPictureId);
            } catch (error) {
                console.log("Old profile picture deletion failed:", error.message);
            }
        }

        return res.status(200).json({
            message: "Profile picture uploaded successfully",
            profilePicture: user.profilePicture
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


exports.deleteProfilePicture = async (req, res) => {
    try {
        const user = await userModel.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (!user.profilePictureId) {
            return res.status(404).json({
                message: "You do not have a profile picture"
            });
        }

        await cloudinary.uploader.destroy(user.profilePictureId);

        user.profilePicture = null;
        user.profilePictureId = null;

        await user.save();

        return res.status(200).json({
            message: "Profile picture deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};
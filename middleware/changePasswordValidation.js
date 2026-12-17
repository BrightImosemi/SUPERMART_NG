const joi = require("joi");

const changePasswordValidation = (req, res, next) => {
  const userSchema = joi.object({
    currentPassword: joi.string().required().messages({
      "any.required": "Current password is required",
      "string.empty": "Current password cannot be empty",
    }),

    newPassword: joi
      .string()
      .pattern(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
      )
      .min(12)
      .max(128)
      .required()
      .messages({
        "any.required": "New password is required",
        "string.empty": "New password cannot be empty",
        "string.pattern.base":
          "New password must contain uppercase, lowercase, a number and a special character",
        "string.min": "New password must be at least 12 characters",
        "string.max": "New password cannot exceed 128 characters",
      }),

    confirmPassword: joi
      .string()
      .valid(joi.ref("newPassword"))
      .required()
      .messages({
        "any.required": "Please confirm your new password",
        "string.empty": "Confirm password cannot be empty",
        "any.only": "Passwords do not match",
      }),
  });

  const { error } = userSchema.validate(req.body);

  if (error) {
    return res.status(400).json({
      message: error.details[0].message,
    });
  }

  next();
};

module.exports = changePasswordValidation;

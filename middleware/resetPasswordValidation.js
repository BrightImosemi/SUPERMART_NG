const joi = require("joi");

const resetPasswordValidation = (req, res, next) => {
    const userSchema = joi.object({
        email: joi.string().trim().lowercase().email().required().messages({
            "any.required": "Email is required",
            "string.empty": "Email cannot be empty",
            "string.email": "Please provide a valid email address",
        }),

        password: joi
            .string()
            .pattern(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
            )
            .min(12)
            .max(128)
            .required()
            .messages({
                "any.required": "Password is required",
                "string.empty": "Password cannot be empty",
                "string.pattern.base":
                    "Password must contain uppercase, lowercase, a number and a special character",
                "string.min": "Password must be at least 12 characters",
                "string.max": "Password cannot exceed 128 characters",
            }),

        confirmPassword: joi
            .string()
            .valid(joi.ref("password"))
            .required()
            .messages({
                "any.required": "Please confirm your password",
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

module.exports = resetPasswordValidation;
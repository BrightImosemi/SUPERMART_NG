const joi = require("joi");

const updateProfileValidation = (req, res, next) => {
  const userSchema = joi
    .object({
      name: joi.string().trim().min(2).max(100).messages({
        "string.empty": "Name cannot be empty",
        "string.min": "Name must be at least 2 characters",
        "string.max": "Name cannot exceed 100 characters",
      }),

      email: joi.string().trim().lowercase().email().max(254).messages({
        "string.empty": "Email cannot be empty",
        "string.email": "Please provide a valid email address",
        "string.max": "Email cannot exceed 254 characters",
      }),

      phone: joi
        .string()
        .pattern(/^\+?[0-9]{7,15}$/)
        .messages({
          "string.empty": "Phone number cannot be empty",
          "string.pattern.base": "Please provide a valid phone number",
        }),

      location: joi.string().trim().max(150).messages({
        "string.empty": "Location cannot be empty",
        "string.max": "Location cannot exceed 150 characters",
      }),
    })
    .min(1)
    .messages({
      "object.min": "Provide at least one profile field to update",
    });

  const { error } = userSchema.validate(req.body);

  if (error) {
    return res.status(400).json({
      message: error.details[0].message,
    });
  }

  next();
};

module.exports = updateProfileValidation;

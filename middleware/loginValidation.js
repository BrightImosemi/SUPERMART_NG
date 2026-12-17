const joi = require("joi");

const loginValidation = (req, res, next) => {
  const userSchema = joi.object({
    email: joi.string().trim().lowercase().email().required().messages({
      "any.required": "Email is required",
      "string.empty": "Email cannot be empty",
      "string.email": "Please provide a valid email address",
    }),

    password: joi.string().required().messages({
      "any.required": "Password is required",
      "string.empty": "Password cannot be empty",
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

module.exports = loginValidation;

const joi = require("joi");

const googleAuthValidation = (req, res, next) => {
  const userSchema = joi.object({
    idToken: joi.string().required().messages({
      "any.required": "Google ID token is required",
      "string.empty": "Google ID token cannot be empty",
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

module.exports = googleAuthValidation;

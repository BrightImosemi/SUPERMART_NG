const joi = require("joi");

const facebookAuthValidation = (req, res, next) => {
  const userSchema = joi.object({
    accessToken: joi.string().required().messages({
      "any.required": "Facebook access token is required",
      "string.empty": "Facebook access token cannot be empty",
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

module.exports = facebookAuthValidation;

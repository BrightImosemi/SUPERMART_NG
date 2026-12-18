const joi = require("joi");

const categoryValidation = (req, res, next) => {
    const categorySchema = joi.object({
        name: joi.string().trim().required().messages({
            "any.required": "Category name is required",
            "string.empty": "Category name cannot be empty"
        }),

        description: joi.string().trim().allow("").optional(),

        image: joi.string().allow("").optional(),

        slug: joi.string().trim().lowercase().required().messages({
            "any.required": "Category slug is required",
            "string.empty": "Category slug cannot be empty"
        }),

        isActive: joi.boolean().optional()
    });

    const { error } = categorySchema.validate(req.body);

    if (error) {
        return res.status(400).json({
            message: error.details[0].message
        });
    }

    next();
};

module.exports = categoryValidation;
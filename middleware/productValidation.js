const joi = require("joi");

const productValidation = (req, res, next) => {
    const productSchema = joi.object({
        name: joi.string().trim().required().messages({
            "any.required": "Product name is required",
            "string.empty": "Product name cannot be empty"
        }),

        description: joi.string().trim().allow("").optional(),

        price: joi.number().min(0).required().messages({
            "any.required": "Product price is required",
            "number.base": "Product price must be a number",
            "number.min": "Product price cannot be negative"
        }),

        category: joi.string().hex().length(24).required().messages({
            "any.required": "Category ID is required",
            "string.hex": "Invalid category ID",
            "string.length": "Invalid category ID"
        }),

        images: joi.array().items(joi.string()).optional(),

        stock: joi.number().integer().min(0).required().messages({
            "any.required": "Product stock is required",
            "number.base": "Stock must be a number",
            "number.integer": "Stock must be a whole number",
            "number.min": "Stock cannot be negative"
        }),

        brand: joi.string().trim().allow("").optional(),

        sku: joi.string().trim().allow("").optional(),

        discount: joi.number().min(0).max(100).optional(),

        isAvailable: joi.boolean().optional()
    });

    const { error } = productSchema.validate(req.body);

    if (error) {
        return res.status(400).json({
            message: error.details[0].message
        });
    }

    next();
};

module.exports = productValidation;
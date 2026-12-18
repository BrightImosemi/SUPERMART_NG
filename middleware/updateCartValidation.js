const joi = require("joi");

const updateCartValidation = (req, res, next) => {

    const cartSchema = joi.object({
        productId: joi.string().hex().length(24).required().messages({
            "any.required": "Product ID is required",
            "string.empty": "Product ID cannot be empty",
            "string.hex": "Invalid product ID",
            "string.length": "Invalid product ID"
        }),

        quantity: joi.number().integer().min(1).required().messages({
            "any.required": "Quantity is required",
            "number.base": "Quantity must be a number",
            "number.integer": "Quantity must be a whole number",
            "number.min": "Quantity must be at least 1"
        })
    });

    const { error } = cartSchema.validate(req.body);

    if (error) {
        return res.status(400).json({
            message: error.details[0].message
        });
    }

    next();
};

module.exports = updateCartValidation;
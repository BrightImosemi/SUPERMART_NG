const cartModel = require("../model/CartModel");
const productModel = require("../model/ProductModel");

exports.addToCart = async (req, res) => {
    try {
        const { productId, quantity } = req.body;

        // Check if product exists
        const product = await productModel.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        // Check if product is available
        if (!product.isAvailable) {
            return res.status(400).json({
                message: "This product is currently unavailable"
            });
        }

        if (product.stock <= 0) {
            return res.status(400).json({
                message: "This product is out of stock"
           });
        }

        // Check product stock
        if (product.stock < quantity) {
            return res.status(400).json({
                message: `Only ${product.stock} units are available`
            });
        }

        // Find the user's cart
        let cart = await cartModel.findOne({
            user: req.userId
        });

        // Create a cart if the user does not have one
        if (!cart) {
            cart = new cartModel({
                user: req.userId,
                items: []
            });
        }

        // Check if the product is already in the cart
        const existingItem = cart.items.find(
            item => item.product.toString() === productId
        );

        if (existingItem) {
            const newQuantity = existingItem.quantity + quantity;

            if (newQuantity > product.stock) {
                return res.status(400).json({
                    message: `You cannot add more than ${product.stock} units of this product`
                });
            }

            existingItem.quantity = newQuantity;

        } else {
            cart.items.push({
                product: productId,
                quantity
            });
        }

        // Save the cart
        await cart.save();

        // Populate product details
        await cart.populate("items.product");

        return res.status(200).json({
            message: "Product added to cart successfully",
            cart
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


exports.getMyCart = async (req, res) => {
    try {
        const cart = await cartModel.findOne({
            user: req.userId
        }).populate("items.product");

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        return res.status(200).json({
            message: "Cart retrieved successfully",
            cart
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


exports.updateCartQuantity = async (req, res) => {
    try {
        const { productId, quantity } = req.body;

        const cart = await cartModel.findOne({
            user: req.userId
        });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        const cartItem = cart.items.find(
            item => item.product.toString() === productId
        );

        if (!cartItem) {
            return res.status(404).json({
                message: "Product not found in cart"
            });
        }

        const product = await productModel.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        if (!product.isAvailable) {
            return res.status(400).json({
                message: "This product is currently unavailable"
            });
        }

        // Check available stock
        if (quantity > product.stock) {
            return res.status(400).json({
                message: `Only ${product.stock} units are available`
            });
        }

        // Update quantity
        cartItem.quantity = quantity;

        await cart.save();

        await cart.populate("items.product");

        return res.status(200).json({
            message: "Cart quantity updated successfully",
            cart
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


exports.removeFromCart = async (req, res) => {
    try {
        const { productId } = req.params;

        // Find the customer's cart
        const cart = await cartModel.findOne({
            user: req.userId
        });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        // Check if product exists in cart
        const cartItem = cart.items.find(
            item => item.product.toString() === productId
        );

        if (!cartItem) {
            return res.status(404).json({
                message: "Product not found in cart"
            });
        }

        // Remove product from cart
        cart.items.pull(cartItem._id);

        // Save cart
        await cart.save();

        await cart.populate("items.product");

        return res.status(200).json({
            message: "Product removed from cart successfully",
            cart
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


exports.clearCart = async (req, res) => {
    try {
        // Find the customer's cart
        const cart = await cartModel.findOne({
            user: req.userId
        });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        // Remove all products from the cart
        cart.items = [];

        // Save the cart
        await cart.save();

        return res.status(200).json({
            message: "Cart cleared successfully",
            cart
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};



exports.calculateCartTotal = async (req, res) => {
    try {
        // Find the customer's cart
        const cart = await cartModel.findOne({
            user: req.userId
        }).populate("items.product");

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        // Calculate subtotal
        let subtotal = 0;

        cart.items.forEach(item => {

            const productPrice = item.product.price;
            const discount = item.product.discount || 0;
            const quantity = item.quantity;

            const discountedPrice = productPrice - (productPrice * discount / 100);

            subtotal += discountedPrice * quantity;

        });

        // Calculate total
        const total = subtotal;

        return res.status(200).json({
            message: "Cart total calculated successfully",
            subtotal,
            total
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};
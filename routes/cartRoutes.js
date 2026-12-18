const express = require("express");
const router = express.Router();

const { addToCart, getMyCart, updateCartQuantity, removeFromCart, clearCart, calculateCartTotal } = require("../controllers/cartController");

const authMiddleware = require("../middleware/authMiddleware");
const addToCartValidation = require("../middleware/addToCartValidation");
const updateCartValidation = require("../middleware/updateCartValidation");



router.post("/add-to-cart", authMiddleware, addToCartValidation, addToCart);
router.get("/my-cart", authMiddleware, getMyCart);
router.patch("/update-cart", authMiddleware, updateCartValidation, updateCartQuantity);
router.delete("/remove-from-cart/:productId", authMiddleware, removeFromCart);
router.delete("/clear-cart", authMiddleware, clearCart);
router.get("/calculate-total", authMiddleware, calculateCartTotal);



module.exports = router;
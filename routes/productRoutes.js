const express = require("express");
const router = express.Router();

const { createProduct, getAllProducts, getOneProduct, updateProduct, deleteProduct, uploadProductImages, deleteProductImage } = require("../controllers/productController");
const productValidation = require("../middleware/productValidation");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const upload = require("../middleware/multer");


router.post("/create-product", authMiddleware, adminMiddleware, productValidation, createProduct);
router.get("/all-products", getAllProducts);
router.get("/one-product/:id", getOneProduct);
router.patch("/update-product/:id", authMiddleware, adminMiddleware, updateProduct);
router.delete("/delete-product/:id", authMiddleware, adminMiddleware, deleteProduct);
router.post("/upload-images/:id", upload.array("images", 15), uploadProductImages);
router.delete("/delete-image/:id/images/:imageId", authMiddleware, adminMiddleware, deleteProductImage);


module.exports = router;
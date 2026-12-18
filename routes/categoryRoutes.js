const express = require("express");
const router = express.Router();

const { createCategory, getAllCategories, getOneCategory, updateCategory, deleteCategory } = require("../controllers/categoryController");
const categoryValidation = require("../middleware/categoryValidation");



router.post("/create", categoryValidation, createCategory);
router.get("/all-categories", getAllCategories);
router.get("/one-category/:id", getOneCategory);
router.put("/update/:id", updateCategory);
router.delete("/delete/:id", deleteCategory);

module.exports = router;
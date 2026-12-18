const categoryModel = require("../model/CategoryModel");
const productModel = require("../model/ProductModel");



exports.createCategory = async (req, res) => {
    try {
        const { name, description, image, slug, isActive } = req.body;

        const existingCategory = await categoryModel.findOne({$or: [{ name }, { slug }]});

        if (existingCategory) {
            return res.status(409).json({
                message: "Category name or slug already exists"
            });
        }

        const category = await categoryModel.create({
            name,
            description,
            image,
            slug,
            isActive
        });

        return res.status(201).json({
            message: "Category created successfully",
            category
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};



exports.getAllCategories = async (req, res) => {
    try {
        const categories = await categoryModel.find();

        return res.status(200).json({
            message: "Categories retrieved successfully",
            totalCategories: categories.length,
            categories
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


exports.getOneCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const category = await categoryModel.findById(id);

        if (!category) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        return res.status(200).json({
            message: "Category retrieved successfully",
            category
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};



exports.updateCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const category = await categoryModel.findByIdAndUpdate(id, req.body, {returnDocument: 'after', runValidators: true});

        if (!category) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        return res.status(200).json({
            message: "Category updated successfully",
            category
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Category name or slug already exists"
            });
        }

        return res.status(500).json({
            message: error.message
        });
    }
};


// DELETE CATEGORY
exports.deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const category = await categoryModel.findById(id);

        if (!category) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        const products = await productModel.countDocuments({
            category: id
        });

        if (products > 0) {
            return res.status(400).json({
                message: "This category cannot be deleted because products are assigned to it"
            });
        }

        await categoryModel.findByIdAndDelete(id);

        return res.status(200).json({
            message: "Category deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};
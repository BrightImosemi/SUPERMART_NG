const productModel = require("../model/ProductModel");
const categoryModel = require("../model/CategoryModel");
const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");



exports.createProduct = async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            category,
            images,
            stock,
            brand,
            sku,
            discount,
            isAvailable
        } = req.body;


        const existingCategory = await categoryModel.findById(category);

        if (!existingCategory) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        // Check duplicate SKU if provided
        if (sku) {
            const existingProduct = await productModel.findOne({ sku });

            if (existingProduct) {
                return res.status(409).json({
                    message: "Product SKU already exists"
                });
            }
        }

        const product = await productModel.create({
            name,
            description,
            price,
            category,
            images,
            stock,
            brand,
            sku,
            discount,
            isAvailable
        });

        return res.status(201).json({
            message: "Product created successfully",
            product
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Product name or SKU already exists"
            });
        }

        return res.status(500).json({
            message: error.message
        });
    }
};



exports.getAllProducts = async (req, res) => {
    try {
        const products = await productModel.find().populate("category");

        return res.status(200).json({
            message: "Products retrieved successfully",
            totalProducts: products.length,
            products
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


exports.getOneProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const product = await productModel.findById(id).populate("category");

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        return res.status(200).json({
            message: "Product retrieved successfully",
            product
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


exports.updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (req.body.category) {
            const existingCategory = await categoryModel.findById(req.body.category);

            if (!existingCategory) {
                return res.status(404).json({
                    message: "Category not found"
                });
            }
        }

        const product = await productModel.findByIdAndUpdate(
            id,
            req.body,
            { returnDocument: 'after', runValidators: true } ).populate("category");

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        return res.status(200).json({
            message: "Product updated successfully",
            product
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Product SKU already exists"
            });
        }

        return res.status(500).json({
            message: error.message
        });
    }
};



exports.deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const product = await productModel.findByIdAndDelete(id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        return res.status(200).json({
            message: "Product deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};



exports.uploadProductImages = async (req, res) => {
    try {
        const { id } = req.params;

        const product = await productModel.findById(id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                message: "Please upload at least one image"
            });
        }

        const uploadedImages = [];

        for (const file of req.files) {
            const image = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    {
                        folder: "Supermart/Products"
                    },
                    (error, result) => {
                        if (error) {
                            reject(error);
                        } else {
                            resolve({
                                url: result.secure_url,
                                public_id: result.public_id
                            });
                        }
                    }
                );

                streamifier.createReadStream(file.buffer).pipe(stream);
            });

            uploadedImages.push(image);
        }

        product.images = product.images.concat(uploadedImages);

        await product.save();

        return res.status(200).json({
            message: "Product images uploaded successfully",
            images: product.images
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


// DELETE A PRODUCT IMAGE
exports.deleteProductImage = async (req, res) => {
    try {
        const { id, imageId } = req.params;

        const product = await productModel.findById(id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        const image = product.images.id(imageId);

        if (!image) {
            return res.status(404).json({
                message: "Product image not found"
            });
        }

        const cloudinaryResponse = await cloudinary.uploader.destroy(
            image.public_id
        );

        if (cloudinaryResponse.result !== "ok" &&
            cloudinaryResponse.result !== "not found") {
            return res.status(500).json({
                message: "Failed to delete image from Cloudinary"
            });
        }

        product.images.pull(imageId);

        await product.save();

        return res.status(200).json({
            message: "Product image deleted successfully",
            images: product.images
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};
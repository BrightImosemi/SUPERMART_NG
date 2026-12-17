const mongoose = require("mongoose");

const wishlistSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Users",
            required: true,
        },

        products: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Products",
            },
        ],
    },
    { timestamps: true }
);

wishlistSchema.index({ user: 1 }, { unique: true });

const wishlistModel = mongoose.model("Wishlists", wishlistSchema);
module.exports = wishlistModel;

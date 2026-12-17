const mongoose = require("mongoose");

const deliverySchema = new mongoose.Schema(
    {
        order: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Orders",
            required: true,
        },

        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Users",
            required: true,
        },

        deliveryAddress: {
            type: String,
            required: true,
            trim: true,
        },

        deliveryFee: {
            type: Number,
            required: true,
            min: 0,
        },

        trackingNumber: {
            type: String,
            unique: true,
            required: true,
        },

        deliveryPersonnel: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Users",
        },

        deliveryStatus: {
            type: String,
            enum: [
                "pending",
                "assigned",
                "picked_up",
                "in_transit",
                "delivered",
                "failed",
            ],
            default: "pending",
        },

        trackingHistory: [
            {
                status: {
                    type: String,
                    required: true,
                },

                note: {
                    type: String,
                    trim: true,
                },

                updatedAt: {
                    type: Date,
                    default: Date.now,
                },
            },
        ],

        estimatedDeliveryDate: {
            type: Date,
        },

        deliveredAt: {
            type: Date,
        },
    },
    { timestamps: true }
);

const deliveryModel = mongoose.model("Deliveries", deliverySchema);
module.exports = deliveryModel;
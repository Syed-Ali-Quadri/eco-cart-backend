import mongoose, { Schema } from "mongoose";

const productSchema = new Schema({
    product_name: { type: String, required: true },
    category: { type: String },
    original_price: { type: Number, required: true },
    image_url: { type: String, required: true },
    quantity: { type: Number, required: true },
    expiry_date: { type: Date },
}, { timestamps: true });

export const Product = mongoose.models.Product || mongoose.model("Product", productSchema);


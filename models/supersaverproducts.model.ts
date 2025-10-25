import mongoose, { Schema } from "mongoose";

const superSaverProducts = new Schema({
    product_name: { type: String, required: true },
    category: { type: String },
    original_price: { type: Number, required: true },
    image_url: { type: String, required: true },
    quantity: { type: Number },
    expiry_date: { type: Date },
    discount_percentage: { type: Number },
    days_left: { type: Number },
    new_price: { type: Number, required: true },
    supercart: { type: Boolean },
});

export const SuperSaverProducts = mongoose.models.SuperSaverProducts || mongoose.model("SuperSaverProducts", superSaverProducts);


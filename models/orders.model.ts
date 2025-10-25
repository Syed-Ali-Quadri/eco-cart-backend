import mongoose, { Schema } from "mongoose";

const OrderSchema = new Schema({
    razorpayOrderId: String,
    razorpayPaymentId: String,
    razorpaySignature: String,
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    items: { type: Array, default: [] },
    userId: String,
    status: { type: String, default: "created" },
}, { timestamps: true });

export default mongoose.models.Order || mongoose.model("Order", OrderSchema);

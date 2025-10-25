import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    address: {
        tyoe: String,
    },
    role: {
        type: String,
        enum: ["customer", "admin", "vendor"],
        default: "customer"
    },
    phoneNumber: {
        type: String,
        required: false,
    },
    profilePicture: {
        type: String,
    }
}, { timestamps: true })

export const User = mongoose.models.User || mongoose.model("User", userSchema);
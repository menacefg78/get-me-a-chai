import mongoose from "mongoose"

const PaymentSchema = new mongoose.Schema({
    name: { type: String, required: true },
    to_user: { type: String, required: true, index: true },
    oid: { type: String, required: true, unique: true },
    message: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 },
    done: { type: Boolean, default: false, index: true },
    paymentId: { type: String },
    createdAt: { type: Date, default: Date.now, index: true },
    completedAt: { type: Date }
})

// Compound index for faster queries
PaymentSchema.index({ to_user: 1, done: 1, amount: -1 })

export default mongoose.models.Payment || mongoose.model("Payment", PaymentSchema)
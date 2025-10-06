"use server"

import Razorpay from "razorpay"
import Payment from "@/model/Payment"
import connectDb from "@/db/connectDb"
import User from "@/model/User"  

export const initiate = async (amount, to_username, paymentform) => {
    try {
        await connectDb()

        // Validate inputs
        if (!amount || amount <= 0) {
            return { success: false, error: "Invalid amount" }
        }
        if (!paymentform.name || paymentform.name.trim().length < 3) {
            return { success: false, error: "Name must be at least 3 characters" }
        }
        if (!paymentform.message || paymentform.message.trim().length < 4) {
            return { success: false, error: "Message must be at least 4 characters" }
        }

        // Find user by username first, then by name (select Razorpay fields explicitly)
        let user = await User.findOne({ username: to_username })
            .select('+razorpayid +razorpaysecret')

        if (!user) {
            user = await User.findOne({ name: to_username })
                .select('+razorpaysecret +razorpayid')
        }
        
        if (!user) {
            console.log("User not found for:", to_username)
            return { success: false, error: "User not found" }
        }

        console.log("Found user:", user.username || user.name)
        console.log("Razorpay ID:", user.razorpayid)
        console.log("Has Secret:", !!user.razorpaysecret)

        if (!user.razorpayid || !user.razorpaysecret) {
            console.log("Missing Razorpay credentials for user:", user.username || user.name)
            return { success: false, error: "Payment gateway not configured for this user" }
        }

        if (!user.razorpayid.startsWith('rzp_')) {
            return { success: false, error: "Invalid Razorpay credentials" }
        }

        // Create Razorpay instance
        const instance = new Razorpay({ 
            key_id: user.razorpayid, 
            key_secret: user.razorpaysecret 
        })

        const options = {
            amount: Number.parseInt(amount),
            currency: "INR",
            receipt: `receipt_${Date.now()}`,
            notes: {
                to_username,
                from_name: paymentform.name
            }
        }

        const order = await instance.orders.create(options)

        // Save pending payment
        await Payment.create({ 
            oid: order.id, 
            amount: amount / 100, 
            to_user: to_username, 
            name: paymentform.name.trim(), 
            message: paymentform.message.trim(),
            done: false,
            createdAt: new Date()
        })

        return { 
            success: true,
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            keyId: user.razorpayid
        }

    } catch (error) {
        console.error("Initiate payment error:", error)
        return { 
            success: false, 
            error: error.message || "Failed to create order" 
        }
    }
}

export const fetchuser = async (username) => {
    try {
        await connectDb()
        
        let user = await User.findOne({ username }).lean()
        if (!user) {
            user = await User.findOne({ name: username }).lean()
        }
        
        if (!user) return null
        
        const plainUser = {
            ...user,
            _id: user._id.toString(),
            createdAt: user.createdAt?.toISOString(),
            updatedAt: user.updatedAt?.toISOString()
        }
        
        delete plainUser.razorpayid
        delete plainUser.razorpaysecret
        
        return plainUser
    } catch (error) {
        console.error("Fetch user error:", error)
        return null
    }
}

export const fetchpayments = async (username) => {
    try {
        await connectDb()
        
        const payments = await Payment.find({ 
            to_user: username, 
            done: true 
        })
        .sort({ amount: -1 })
        .limit(10)
        .lean()
        
        return payments.map(p => ({
            ...p,
            _id: p._id.toString(),
            createdAt: p.createdAt?.toISOString()
        }))
    } catch (error) {
        console.error("Fetch payments error:", error)
        return []
    }
}

export const markPaymentDone = async (oid) => {
    try {
        await connectDb()
        const payment = await Payment.findOne({ oid })
        if (!payment) return { success: false, error: "Payment not found" }

        payment.done = true
        await payment.save()
        return { success: true }
    } catch (error) {
        console.error("Mark payment done error:", error)
        return { success: false, error: error.message || "Failed to update payment" }
    }
}

export const updateProfile = async (data, oldusername) => {
    try {
        await connectDb()
        const ndata = Object.fromEntries(data)

        if (ndata.username) {
            ndata.username = ndata.username.trim().toLowerCase()
        }

        if (ndata.razorpayid && !ndata.razorpayid.startsWith('rzp_')) {
            return { error: "Invalid Razorpay Key ID format" }
        }

        if (oldusername !== ndata.username) {
            const existingUser = await User.findOne({ username: ndata.username })
            if (existingUser) {
                return { error: "Username already exists" }
            }
            
            await User.updateOne({ email: ndata.email }, ndata)
            await Payment.updateMany(
                { to_user: oldusername }, 
                { to_user: ndata.username }
            )
        } else {
            await User.updateOne({ email: ndata.email }, ndata)
        }

        return { success: true }
    } catch (error) {
        console.error("Update profile error:", error)
        return { error: error.message || "Failed to update profile" }
    }
}

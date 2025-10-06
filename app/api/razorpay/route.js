import { NextResponse } from 'next/server'
import connectDb from "@/db/connectDb"
import Payment from "@/model/Payment"
import User from "@/model/User"
import crypto from "crypto"

export async function POST(req) {
    try {
        await connectDb()

        const formData = await req.formData()
        const razorpay_order_id = formData.get('razorpay_order_id')
        const razorpay_payment_id = formData.get('razorpay_payment_id')
        const razorpay_signature = formData.get('razorpay_signature')

        console.log("Payment verification attempt for order:", razorpay_order_id)

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            console.error("Missing payment data")
            return NextResponse.redirect(
                `${process.env.NEXT_PUBLIC_URL}?paymentdone=false`,
                { status: 302 }
            )
        }

        // Find pending payment
        const payment = await Payment.findOne({ oid: razorpay_order_id, done: false })
        
        if (!payment) {
            console.error("Payment not found:", razorpay_order_id)
            return NextResponse.redirect(
                `${process.env.NEXT_PUBLIC_URL}?paymentdone=false`,
                { status: 302 }
            )
        }

        console.log("Payment found for user:", payment.to_user)

        // Get recipient's Razorpay secret for verification - try username first, then name
        let user = await User.findOne({ username: payment.to_user })
            .select('+razorpaysecret +razorpayid')

        if (!user) {
            console.log("User not found by username, trying name field...")
            user = await User.findOne({ name: payment.to_user })
                .select('+razorpaysecret +razorpayid')
        }
        
        console.log("User found:", !!user, "Has secret:", !!user?.razorpaysecret)

        if (!user || !user.razorpaysecret) {
            console.error("User or secret not found for:", payment.to_user)
            return NextResponse.redirect(
                `${process.env.NEXT_PUBLIC_URL}?paymentdone=false`,
                { status: 302 }
            )
        }

        // Verify signature
        const text = `${razorpay_order_id}|${razorpay_payment_id}`
        const generated_signature = crypto
            .createHmac("sha256", user.razorpaysecret)
            .update(text)
            .digest("hex")

        if (generated_signature !== razorpay_signature) {
            console.error("Signature mismatch for order:", razorpay_order_id)
            return NextResponse.redirect(
                `${process.env.NEXT_PUBLIC_URL}?paymentdone=false`,
                { status: 302 }
            )
        }

        console.log("Signature verified! Marking payment as done...")

        // Mark payment as done
        await Payment.updateOne(
            { oid: razorpay_order_id },
            { 
                $set: { 
                    done: true, 
                    paymentId: razorpay_payment_id,
                    completedAt: new Date()
                }
            }
        )

        console.log("✓ Payment completed successfully:", razorpay_order_id)

        // Redirect to success page
        return NextResponse.redirect(
            `${process.env.NEXT_PUBLIC_URL}/${payment.to_user}?paymentdone=true`,
            { status: 302 }
        )

    } catch (error) {
        console.error("Payment verification error:", error)
        return NextResponse.redirect(
            `${process.env.NEXT_PUBLIC_URL}?paymentdone=false`,
            { status: 302 }
        )
    }
}
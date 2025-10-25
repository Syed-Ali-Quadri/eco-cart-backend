import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/db/index";
import Order from "@/models/orders.model";
import instance from "@/util/razorpay";

export async function POST(req: NextRequest) {
    try {
        await connectDB();
        const { amount, items, userId } = await req.json();

        if (!amount) {
            return NextResponse.json({ error: "amount required" }, { status: 400 });
        }

        const options = {
            amount: amount, // amount in paise
            currency: "INR",
            receipt: `rcpt_${Date.now()}`,
            payment_capture: 1, // auto capture
        };

        const order = await instance.orders.create(options);

        const dbOrder = await Order.create({
            razorpayOrderId: order.id,
            amount: order.amount,
            currency: order.currency,
            items: items || [],
            userId: userId || null,
            status: "created",
        });

        return NextResponse.json({ ok: true, order, dbOrder }, { status: 200 });
    } catch (err: any) {
        console.error("create-order error:", err);
        return NextResponse.json(
            { error: err.message || "server error" },
            { status: 500 }
        );
    }
}

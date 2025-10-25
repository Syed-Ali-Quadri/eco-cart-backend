import type { NextApiRequest, NextApiResponse } from "next";
import crypto from "crypto";
import connectDB from "@/db";
import Order from "@/models/orders.model";

export const config = {
    api: {
        bodyParser: false, // we need raw body for signature verification
    },
};

async function buffer(readable: any) {
    const chunks: any[] = [];
    for await (const chunk of readable) chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
    return Buffer.concat(chunks);
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== "POST") return res.status(405).end();

    try {
        const buf = await buffer(req);
        const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET!;
        const signature = req.headers["x-razorpay-signature"] as string;

        const expected = crypto.createHmac("sha256", webhookSecret).update(buf).digest("hex");
        if (expected !== signature) {
            console.warn("Invalid webhook signature");
            return res.status(400).send("invalid signature");
        }

        const payload = JSON.parse(buf.toString());
        const event = payload.event;

        await connectDB();

        if (event === "payment.captured") {
            const paymentEntity = payload.payload.payment.entity;
            const orderId = paymentEntity.order_id;
            await Order.findOneAndUpdate({ razorpayOrderId: orderId }, {
                status: "paid",
                razorpayPaymentId: paymentEntity.id,
                // other fields
            });
        } else if (event === "payment.failed") {
            const paymentEntity = payload.payload.payment.entity;
            const orderId = paymentEntity.order_id;
            await Order.findOneAndUpdate({ razorpayOrderId: orderId }, { status: "failed" });
        } else if (event === "refund.processed" || event === "refund.created") {
            // handle refunds
        }

        // respond 200 to acknowledge
        res.status(200).send("ok");
    } catch (err: any) {
        console.error("webhook error:", err);
        res.status(500).send("error");
    }
}

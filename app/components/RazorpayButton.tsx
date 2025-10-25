"use client"

import React from "react";
import axios from "axios";

declare global {
    interface Window {
        Razorpay: any;
    }
}

type Props = {
    amount: number; // rupees, or send paise? we will send rupees and convert server-side
    items?: any[];
    userId?: string;
};

export default function CheckoutButton({ amount, items, userId }: Props) {

    const handleCheckout = async () => {
        try {
            // create order on server, send amount in paise
            const { data } = await axios.post("/api/create-order", {
                amount: Math.round(amount * 100), // convert ₹ -> paise
                items,
                userId,
            });

            const { order } = data;
            const options = {
                key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, // from env
                amount: order.amount,
                currency: order.currency,
                name: "Your Marketplace",
                description: "Order Payment",
                order_id: order.id,
                handler: async function (response: any) {
                    // response.razorpay_payment_id, razorpay_order_id, razorpay_signature
                    // Notify server to verify & update DB
                    await axios.post("/api/verify-payment", {
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_signature: response.razorpay_signature,
                    });
                    // redirect or show success
                    window.location.href = "/order-success";
                },
                theme: { color: "#3399cc" },
            };

            // load checkout script
            const script = document.createElement("script");
            script.src = "https://checkout.razorpay.com/v1/checkout.js";
            script.async = true;
            script.onload = () => {
                const rzp = new window.Razorpay(options);
                rzp.on("payment.failed", function (response: any) {
                    console.error("Payment failed", response);
                    // show failure UI
                });
                rzp.open();
            };
            document.body.appendChild(script);

        } catch (err) {
            console.error("checkout error:", err);
        }
    };

    return <button onClick={handleCheckout}>Pay ₹{amount}</button>;
}

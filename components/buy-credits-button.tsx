"use client"

import { useState } from "react";
import Script from "next/script";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export function BuyCreditsButton() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handlePayment = async () => {
    setIsLoading(true);

    try {
        if (!window.Razorpay) {
            alert("Razorpay SDK failed to load. Please check your connection.");
            setIsLoading(false);
            return;
        }

        // 1. Create Order
        const res = await fetch("/api/payment/order", { method: "POST" });
        const order = await res.json();

        if (order.error) {
            alert("Error creating order: " + order.error);
            setIsLoading(false);
            return;
        }

        // 2. Open Razorpay
        const options = {
            key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_1234567890", // Fallback for dev
            amount: order.amount,
            currency: order.currency,
            name: "PixFit Studio",
            description: "100 Credits Top-up",
            order_id: order.id,
            handler: (response: any) => {
                console.log(response);
                alert("Payment Successful! Credits added.");
                router.refresh();
            },
            prefill: {
                name: "User",
                email: "user@example.com",
                contact: "9999999999",
            },
            theme: {
                color: "#0F172A",
            },
        };

        const rzp1 = new window.Razorpay(options);
        rzp1.open();
    } catch (err) {
        console.error(err);
        alert("Payment failed");
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <>
      <Script
        id="razorpay-checkout-js"
        src="https://checkout.razorpay.com/v1/checkout.js"
      />
      <Button onClick={handlePayment} disabled={isLoading}>
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Buy Credits (₹499)
      </Button>
    </>
  );
}

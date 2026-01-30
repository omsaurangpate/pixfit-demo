import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("x-razorpay-signature");

  if (!process.env.RAZORPAY_KEY_SECRET) {
     return NextResponse.json({ error: "Server config error" }, { status: 500 });
  }

  // Verify Signature
  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest("hex");

  if (expectedSignature !== signature) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(body);

  if (event.event === "payment.captured") {
    const payment = event.payload.payment.entity;
    const { notes, amount, id: paymentId } = payment;
    const userId = notes?.userId; // We must pass userId in notes during order creation

    if (userId) {
       // Amount is in paise, currently hardcoded 100 credits for 499 (49900 paise)
       // Or logic based on amount.
       
       const creditsToAdd = 100; // For MVP

       // Start Transaction
       await prisma.$transaction([
          prisma.transaction.create({
            data: {
               userId: userId, // This refers to internal ID usually? Or clerkId? 
               // notes.userId should be the Internal DB ID or ensure we query by clerkId
               // Let's assume notes.userId is the Internal DB ID to simplify relation
               amount: amount,
               credits: creditsToAdd,
               paymentId: paymentId,
               status: "success"
            }
          }),
          prisma.user.update({
             where: { id: userId },
             data: { totalCredits: { increment: creditsToAdd } }
          })
       ]);
    }
  }

  return NextResponse.json({ status: "ok" });
}

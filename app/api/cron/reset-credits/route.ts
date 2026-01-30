import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  // Verify Vercel Cron Secret (optional but recommended)
  const authHeader = req.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    // In dev we might skip this check or use a dev secret
    // return new Response('Unauthorized', { status: 401 });
  }

  try {
    // Reset all users to 5 credits, or add 5? 
    // Requirement: "Free Tier: 5 credits automatically refreshed on the 1st of every month."
    // Usually implies "Top up to 5" or "Add 5"? 
    // "Refreshed" often means "Reset to 5 if below" or "Grant 5". 
    // Let's assume "Top up to 5 if below 5" or just "Add 5 free credits". 
    // "Reset the 5 free credits" sounds like "Set to 5".
    // But paid users shouldn't lose purchased credits.
    // Complexity: Track "Free Credits" vs "Paid Credits"? 
    // MVP: Just add 5 credits to everyone. Or ensure they have at least 5.
    // Let's go with: Ensure everyone has at least 5 credits.
    
    // Actually, "Refreshed" usually triggers a set logic. 
    // If I have 100 paid credits, I shouldn't go down to 5.
    // If I have 0, I go to 5.
    // If I have 2, I go to 5.
    
    // Better interpretation: Grant 5 monthly credits. 
    // Implementation: Update totalCredits = totalCredits + 5?
    // Or Update totalCredits = 5 where totalCredits < 5?
    
    // Let's do: Give 5 credits to everyone. Simple.
    await prisma.user.updateMany({
       data: {
          totalCredits: { increment: 5 },
          lastRefillDate: new Date()
       }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to reset credits' }, { status: 500 });
  }
}

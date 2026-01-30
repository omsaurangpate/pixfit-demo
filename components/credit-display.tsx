import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function CreditDisplay() {
  const { userId } = await auth();
  
  // If no user, or loading, handled by suspense usually, but here just return null or skeleton
  if (!userId) return null;

  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
    select: { totalCredits: true }
  });

  // If user not in DB yet (lazy sync pending), assume 0 or 5 (default)
  const credits = user?.totalCredits ?? 5; 

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-secondary rounded-lg border">
        <span className="text-sm font-medium">Balance:</span>
        <span className="text-xl font-bold text-primary">{credits}</span>
        <span className="text-xs text-muted-foreground">Credits</span>
    </div>
  );
}

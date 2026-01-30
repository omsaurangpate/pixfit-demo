"use server";

import { auth } from "@clerk/nextjs/server";
import { put } from "@vercel/blob";
import { processProductImage } from "@/lib/image-processor";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function processImageAction(formData: FormData) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const file = formData.get("file") as File;
  if (!file) {
    throw new Error("No file provided");
  }

  // Check User and Credits in DB
  const user = await prisma.user.findUnique({
    where: { clerkId: userId }
  });

  if (!user) {
     // Optional: Create user if not exists (sync usually handles this, but for safety)
     // await prisma.user.create({ data: { clerkId: userId, email: "..." } })
     throw new Error("User not found in database. Please refresh.");
  }

  if (user.totalCredits < 1) {
    throw new Error("Insufficient credits");
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Process Image
    const processedImageBuffer = await processProductImage(buffer);

    // Upload to Vercel Blob
    const filename = `${userId}-${Date.now()}-processed.jpg`;
    const blob = await put(filename, processedImageBuffer, {
      access: "public",
      contentType: "image/jpeg",
    });

    // Deduct Credit & Log Job in DB
    await prisma.user.update({
      where: { clerkId: userId },
      data: { totalCredits: { decrement: 1 } },
    });

    await prisma.job.create({
      data: {
        userId: user.id, // We need to fetch the internal User ID first, or upsert user on auth
        originalUrl: "file-upload", // simplified 
        processedUrl: blob.url,
        status: "completed"
      }
    });

    revalidatePath("/");
    
    return { success: true, url: blob.url };
  } catch (error) {
    console.error("Processing Error:", error);
    return { success: false, error: "Failed to process image" };
  }
}

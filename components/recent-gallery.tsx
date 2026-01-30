import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Download } from "lucide-react";

export async function RecentGallery() {
  const { userId } = await auth();
  if (!userId) return null;

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user) return (<div>Loading...</div>);

  const jobs = await prisma.job.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 12
  });

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg">Recently Processed</CardTitle>
      </CardHeader>
      <CardContent>
        {jobs.length === 0 ? (
            <div className="flex items-center justify-center py-10 text-muted-foreground border-2 border-dashed rounded-lg">
            No images processed yet.
            </div>
        ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {jobs.map((job: { id: string; processedUrl: string | null; originalUrl: string }) => (
                    <div key={job.id} className="group relative aspect-square bg-muted rounded-md overflow-hidden border">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img 
                            src={job.processedUrl || job.originalUrl} 
                            alt="Processed" 
                            className="w-full h-full object-cover"
                        />
                        {job.processedUrl && (
                            <Link href={job.processedUrl} target="_blank" className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                                <Download className="w-6 h-6" />
                            </Link>
                        )}
                    </div>
                ))}
            </div>
        )}
      </CardContent>
    </Card>
  )
}

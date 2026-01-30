import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { UploadZone } from "@/components/upload-zone";
import { RecentGallery } from "@/components/recent-gallery";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Wand2 } from "lucide-react";
import { BuyCreditsButton } from "@/components/buy-credits-button";
import { CreditDisplay } from "@/components/credit-display";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <header className="border-b bg-white dark:bg-slate-900 px-6 py-4 flex items-center justify-between sticky top-0 z-10 transition-all duration-300">
        <div className="flex items-center gap-2">
            <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                <Wand2 className="w-5 h-5" />
            </div>
          <h1 className="text-xl font-bold tracking-tight">PixFit Studio</h1>
        </div>
        <div className="flex items-center gap-4">
          <SignedIn>
            <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-secondary rounded-full text-sm font-medium">
                <span>Credits:</span>
                <span className="text-primary font-bold">5</span>
            </div>
            <UserButton afterSignOutUrl="/" />
          </SignedIn>
          <SignedOut>
            <SignInButton mode="modal">
              <Button>Sign In</Button>
            </SignInButton>
          </SignedOut>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <SignedIn>
            <div className="space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight mb-2">Bulk Studio</h2>
                        <p className="text-muted-foreground">Upload your product photos to automatically remove backgrounds, resize, and optimize for marketplaces.</p>
                    </div>
                    <div className="flex items-center gap-4">
                       <CreditDisplay />
                       <BuyCreditsButton /> 
                    </div>
                </div>
                
                <UploadZone />
                
                <RecentGallery />
            </div>
        </SignedIn>

        <SignedOut>
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-6">
                <div className="bg-primary/10 p-6 rounded-full mb-4">
                     <Wand2 className="w-16 h-16 text-primary" />
                </div>
                <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight max-w-2xl bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
                    e-Commerce Image Editing, <br/> Automated.
                </h2>
                <p className="text-xl text-muted-foreground max-w-lg">
                    Stop spending hours in Photoshop. PixFit Studio transforms your raw photos into marketplace-ready images in seconds.
                </p>
                <div className="flex gap-4 pt-4">
                    <SignInButton mode="modal">
                        <Button size="lg" className="h-12 px-8 text-lg shadow-lg hover:shadow-xl transition-all">Get Started for Free</Button>
                    </SignInButton>
                    <Button variant="outline" size="lg" className="h-12 px-8 text-lg">View Demo</Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 text-left w-full max-w-4xl">
                     <Card>
                        <CardContent className="pt-6">
                            <h3 className="font-bold text-lg mb-2">Background Removal</h3>
                            <p className="text-muted-foreground">Studio-quality cutouts powered by AI.</p>
                        </CardContent>
                     </Card>
                     <Card>
                        <CardContent className="pt-6">
                            <h3 className="font-bold text-lg mb-2">Smart Resizing</h3>
                            <p className="text-muted-foreground">Auto-scale to 1:1 ratio with perfect padding.</p>
                        </CardContent>
                     </Card>
                     <Card>
                        <CardContent className="pt-6">
                            <h3 className="font-bold text-lg mb-2">Bulk Processing</h3>
                            <p className="text-muted-foreground">Edit 20+ images at once. Download as ZIP.</p>
                        </CardContent>
                     </Card>
                </div>
            </div>
        </SignedOut>
      </div>
    </main>
  );
}

"use client"

import * as React from "react"
import { UploadCloud, Image as ImageIcon, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export function UploadZone() {
  const [isDragActive, setIsDragActive] = React.useState(false)
  const [files, setFiles] = React.useState<File[]>([])
  const [isUploading, setIsUploading] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragActive(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragActive(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(Array.from(e.dataTransfer.files))
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(Array.from(e.target.files))
    }
  }

  const handleFiles = (newFiles: File[]) => {
    const validFiles = newFiles.filter(file => file.type.startsWith("image/"))
    if (validFiles.length) {
        setFiles(prev => [...prev, ...validFiles])
    }
  }

  const handleUpload = async () => {
    setIsUploading(true)
    // TODO: Implement actual upload logic
    await new Promise(resolve => setTimeout(resolve, 2000))
    setIsUploading(false)
    setFiles([])
    alert("Upload simulation complete.")
  }

  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "flex flex-col items-center justify-center p-10 border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-200",
            isDragActive ? "border-primary bg-secondary/50" : "border-muted-foreground/25 hover:bg-secondary/20"
          )}
        >
            <input
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                ref={fileInputRef}
                onChange={handleFileInput}
            />
            <UploadCloud className="w-12 h-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">Drag & drop files here</p>
            <p className="text-sm text-muted-foreground mt-1">or click to browse</p>
            <p className="text-xs text-muted-foreground mt-4">Up to 20 images at once</p>
        </div>

        {files.length > 0 && (
            <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between">
                    <h4 className="font-medium text-sm">Selected Files ({files.length})</h4>
                    <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setFiles([]); }}>
                        Clear all
                    </Button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {files.slice(0, 8).map((file, i) => (
                        <div key={i} className="relative aspect-square bg-muted rounded-md overflow-hidden flex items-center justify-center border">
                            <ImageIcon className="w-8 h-8 text-muted-foreground" />
                            <span className="absolute bottom-1 left-2 text-[10px] truncate max-w-[90%]">{file.name}</span>
                        </div>
                    ))}
                    {files.length > 8 && (
                        <div className="flex items-center justify-center aspect-square bg-muted rounded-md border text-sm text-muted-foreground">
                            +{files.length - 8} more
                        </div>
                    )}
                </div>
                <Button className="w-full" onClick={handleUpload} disabled={isUploading}>
                    {isUploading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    {isUploading ? "Processing..." : "Process Images"}
                </Button>
            </div>
        )}
      </CardContent>
    </Card>
  )
}

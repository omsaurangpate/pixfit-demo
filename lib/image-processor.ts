import axios from 'axios';
import sharp from 'sharp';

export async function removeBackground(imageBuffer: Buffer): Promise<Buffer> {
  const apiKey = process.env.PIXIAN_API_KEY;
  if (!apiKey) {
    throw new Error("PIXIAN_API_KEY is not configured");
  }

  const formData = new FormData();
  // Blob requires a File-like object, but in Node we might need to handle this differently with axios
  // Using generic axios request with buffer
  
  try {
     const response = await axios.post('https://api.pixian.ai/api/v2/remove-background', imageBuffer, {
        headers: {
            'Authorization': `Basic ${Buffer.from(`${apiKey}:`).toString('base64')}`,
            'Content-Type': 'image/jpeg' // Or detect based on input
        },
        responseType: 'arraybuffer'
     });
     return Buffer.from(response.data);
  } catch (error) {
    console.error("Pixian API Error:", error);
    throw new Error("Failed to remove background");
  }
}

export async function processProductImage(originalBuffer: Buffer): Promise<Buffer> {
    // 1. Remove Background
    // For MVP, if API key is missing, we might skip this or fail.
    // We'll try to remove BG, if it fails, we might just process the original (or throw).
    let processedBuffer = originalBuffer;
    if (process.env.PIXIAN_API_KEY) {
        processedBuffer = await removeBackground(originalBuffer);
    }

    // 2. Process with Sharp (Square, 85% fill, White BG)
    const image = sharp(processedBuffer);
    const metadata = await image.metadata();
    
    if (!metadata.width || !metadata.height) {
        throw new Error("Invalid image metadata");
    }

    // Determine target size (e.g. 2000x2000 or max dimension)
    const size = Math.max(metadata.width, metadata.height, 1000); // Minimum 1000px
    const targetSize = 2000; // Standardize to 2000x2000 for marketplace
    
    // Resize image to fit within targetSize * 0.85 (85% coverage)
    const contentSize = Math.floor(targetSize * 0.85);

    // Resize the object itself to fit inside the content box
    const resizedObject = await image
        .resize({
            width: contentSize,
            height: contentSize,
            fit: 'contain',
            background: { r: 0, g: 0, b: 0, alpha: 0 } // Transparent padding if aspect ratio differs
        })
        .toBuffer();

    // Composite onto white square background
    const finalImage = await sharp({
        create: {
            width: targetSize,
            height: targetSize,
            channels: 4,
            background: { r: 255, g: 255, b: 255, alpha: 1 }
        }
    })
    .composite([{
        input: resizedObject,
        gravity: 'centre'
    }])
    .jpeg({ quality: 80, mozjpeg: true }) // Optimize under 2MB usually
    .toBuffer();

    return finalImage;
}

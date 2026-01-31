import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

// Initialize S3 Client for Filebase
const s3Client = new S3Client({
    endpoint: "https://s3.filebase.com",
    region: "us-east-1", // Filebase uses us-east-1 by default
    forcePathStyle: true, // Use path-style URLs to avoid CORS issues with virtual-hosted style
    credentials: {
        accessKeyId: import.meta.env.VITE_FILEBASE_ACCESS_KEY,
        secretAccessKey: import.meta.env.VITE_FILEBASE_SECRET_KEY,
    },
});

export const uploadToFilebase = async (file: File): Promise<string> => {
    try {
        const bucketName = import.meta.env.VITE_FILEBASE_BUCKET;
        const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
        
        // Convert File to Uint8Array to avoid stream issues in browser
        const arrayBuffer = await file.arrayBuffer();
        const fileContent = new Uint8Array(arrayBuffer);

        const command = new PutObjectCommand({
            Bucket: bucketName,
            Key: fileName,
            Body: fileContent,
            ContentType: file.type,
            ContentLength: file.size,
            ACL: "public-read", // Ensure file is readable via IPFS gateway
        });

        await s3Client.send(command);

        // Construct the public URL (using Filebase S3 URL structure)
        // Alternatively, you can use the IPFS CID if returned, but simple S3 URL is easier for now
        // Format: https://[bucket].s3.filebase.com/[key]
        const url = `https://${bucketName}.s3.filebase.com/${fileName}`;
        
        return url;
    } catch (error) {
        console.error("Error uploading to Filebase:", error);
        throw error; // Re-throw to let the UI handle the error alert
    }
};

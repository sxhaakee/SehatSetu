import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

// Initialize S3 Client for Filebase
const accessKey = import.meta.env.VITE_FILEBASE_ACCESS_KEY;
const secretKey = import.meta.env.VITE_FILEBASE_SECRET_KEY;
const bucketName = import.meta.env.VITE_FILEBASE_BUCKET;

const s3Client = new S3Client({
    endpoint: "https://s3.filebase.com",
    region: "us-east-1",
    // Switching to virtual-hosted style (bucket.s3.filebase.com) which is often better for CORS
    forcePathStyle: false, 
    credentials: {
        accessKeyId: accessKey || "missing",
        secretAccessKey: secretKey || "missing",
    },
});

export const uploadToFilebase = async (file: File): Promise<string> => {
    if (!accessKey || !secretKey || !bucketName) {
        throw new Error("Filebase credentials or bucket name are missing in .env file");
    }

    try {
        console.log(`Starting upload to Filebase bucket: ${bucketName}...`);
        const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
        
        const arrayBuffer = await file.arrayBuffer();
        const fileContent = new Uint8Array(arrayBuffer);

        const command = new PutObjectCommand({
            Bucket: bucketName,
            Key: fileName,
            Body: fileContent,
            ContentType: file.type,
            // Removing ACL: "public-read" because it can trigger preflight blocks.
            // Ensure your Filebase bucket is set to "Public" in the dashboard.
        });

        const response: any = await s3Client.send(command);
        console.log("Filebase Upload Success:", response);
        
        // Attempt to find CID in headers
        const headers = response?.$metadata?.headers || response?.$metadata?.httpHeaders || {};
        let cid = headers['x-amz-meta-cid'] || headers['x-amz-meta-cid'.toLowerCase()];
        
        // Sometimes Filebase puts it in the ETag or ETag itself is used as part of IPFS pin verification
        if (!cid && response.ETag) {
            cid = response.ETag.replace(/"/g, ''); 
        }
        
        if (cid && cid.length > 20) {
            console.log("IPFS CID Found:", cid);
            return `https://ipfs.filebase.io/ipfs/${cid}`;
        }

        console.warn("Could not extract IPFS CID. Using S3 fallback. To fix this, ensure 'x-amz-meta-cid' is in your CORS ExposeHeaders.");
        return `https://s3.filebase.com/${bucketName}/${fileName}`;
    } catch (error) {
        console.error("Critical Filebase Upload Error:", error);
        throw error;
    }
};

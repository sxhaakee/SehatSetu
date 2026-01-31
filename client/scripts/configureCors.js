import { S3Client, PutBucketCorsCommand } from "@aws-sdk/client-s3";

// Hardcoded credentials from previous context to ensure script runs independently
const config = {
    endpoint: "https://s3.filebase.com",
    region: "us-east-1",
    credentials: {
        accessKeyId: "FC42D73B4D30AE8675D3",
        secretAccessKey: "2kKDojW2txYIGXZrN45hJovFOjWCwVoWIso1Hl6l",
    },
    bucket: "health-docs"
};

const client = new S3Client(config);

const corsParams = {
    Bucket: config.bucket,
    CORSConfiguration: {
        CORSRules: [
            {
                // Allow all headers to be sent
                AllowedHeaders: ["*"],
                // Allow specific methods associated with upload/download
                AllowedMethods: ["PUT", "POST", "GET", "HEAD"],
                // Allow all origins (or you can restrict to ["http://localhost:5173"])
                AllowedOrigins: ["*"],
                // Expose headers for the browser to read
                ExposeHeaders: ["ETag", "x-amz-server-side-encryption", "x-amz-request-id", "x-amz-id-2"]
            }
        ]
    }
};

const run = async () => {
    try {
        console.log(`Applying CORS configuration to bucket: ${config.bucket}...`);
        const command = new PutBucketCorsCommand(corsParams);
        await client.send(command);
        console.log("✅ CORS configuration applied successfully!");
        console.log("You should now be able to upload files from the browser.");
    } catch (err) {
        console.error("❌ Error applying CORS configuration:", err);
    }
};

run();

import { S3Client, GetBucketCorsCommand } from "@aws-sdk/client-s3";

const config = {
    endpoint: "https://s3.filebase.com",
    region: "us-east-1",
    credentials: {
        accessKeyId: "FC42D73B4D30AE8675D3",
        secretAccessKey: "2kKDojW2txYlGXZrN45hJovFOjWCvvVoWlso1Hl6I",
    },
    // Filebase endpoints can sometimes be finicky with path style vs virtual, 
    // but for Metadata operations usually it doesn't matter as much.
    // We'll trust the default for now.
    forcePathStyle: true,
};

const client = new S3Client(config);

const run = async () => {
    try {
        const bucket = "health-docs";
        console.log(`Checking CORS configuration for bucket: ${bucket}...`);
        const command = new GetBucketCorsCommand({ Bucket: bucket });
        const response = await client.send(command);
        console.log("✅ Current CORS Configuration:");
        console.log(JSON.stringify(response.CORSRules, null, 2));
    } catch (err) {
        console.error("❌ Error retrieving CORS configuration:", err);
    }
};

run();

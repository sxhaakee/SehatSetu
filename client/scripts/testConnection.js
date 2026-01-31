import { S3Client, ListBucketsCommand, PutObjectCommand } from "@aws-sdk/client-s3";

const config = {
    endpoint: "https://s3.filebase.com",
    region: "us-east-1",
    credentials: {
        accessKeyId: "FC42D73B4D30AE8675D3",
        secretAccessKey: "2kKDojW2txYIGXZrN45hJovFOjWCwVoWIso1Hl6l",
    },
    forcePathStyle: true,
};

const client = new S3Client(config);

const run = async () => {
    try {
        console.log("Testing connection to Filebase...");

        // 1. List Buckets
        console.log("Listing buckets...");
        const listCmd = new ListBucketsCommand({});
        const listRes = await client.send(listCmd);

        console.log("✅ Buckets found:");
        listRes.Buckets.forEach(b => console.log(` - ${b.Name} (Created: ${b.CreationDate})`));

        // 2. Check if health-docs exists
        const exists = listRes.Buckets.find(b => b.Name === "health-docs");

        if (exists) {
            console.log("✅ 'health-docs' bucket found!");

            // 3. Try a simple upload (Node.js doesn't enforce CORS)
            console.log("Attempting test upload from Node.js...");
            const uploadCmd = new PutObjectCommand({
                Bucket: "health-docs",
                Key: "test-connectivity.txt",
                Body: "Hello from Node.js!",
                ContentType: "text/plain",
                ACL: "public-read"
            });
            await client.send(uploadCmd);
            console.log("✅ Test upload successful! (Node.js upload works)");
        } else {
            console.error("❌ 'health-docs' bucket NOT found in your account!");
        }

    } catch (err) {
        console.error("❌ Error testing connection:", err);
    }
};

run();

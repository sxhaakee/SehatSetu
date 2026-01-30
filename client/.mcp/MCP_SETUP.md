# MCP Firebase Integration Guide

## Step 1: Generate Firebase Service Account Key

1. **Open Firebase Console:**
   - Go to: https://console.firebase.google.com/project/arogya-31a6e/settings/serviceaccounts/adminsdk

2. **Generate Private Key:**
   - You should see a page titled "Service accounts"
   - Click the **"Generate new private key"** button
   - A warning dialog will appear - Click **"Generate key"**
   - A JSON file will download automatically

3. **Save the File:**
   - The downloaded file will be named something like: `arogya-31a6e-firebase-adminsdk-xxxxx-xxxxxxxxxx.json`
   - Move this file to: `C:\Users\haash\OneDrive\Desktop\health care\.mcp\firebase-admin-sdk.json`
   - **IMPORTANT:** Rename it to exactly `firebase-admin-sdk.json`

## Step 2: Update MCP Configuration

Once you've saved the service account file, update `.mcp\config.json`:

```json
{
  "mcpServers": {
    "firebase": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-firebase"
      ],
      "env": {
        "GOOGLE_APPLICATION_CREDENTIALS": "C:\\Users\\haash\\OneDrive\\Desktop\\health care\\.mcp\\firebase-admin-sdk.json",
        "FIREBASE_PROJECT_ID": "arogya-31a6e",
        "FIREBASE_DATABASE_URL": "https://arogya-31a6e.firebaseio.com"
      }
    }
  }
}
```

## Step 3: Secure Your Service Account

**CRITICAL SECURITY:**
1. Add `.mcp/firebase-admin-sdk.json` to `.gitignore`
2. Never commit this file to GitHub
3. This file gives full admin access to your Firebase project

Add to your `.gitignore`:
```
# Firebase Service Account (NEVER COMMIT!)
.mcp/firebase-admin-sdk.json
```

## Step 4: Restart Antigravity/VS Code

After saving the configuration:
1. Close and reopen VS Code, OR
2. Reload the Antigravity extension

## Step 5: Verify Connection

Once restarted, I (Antigravity) will be able to:
- Read/write directly to your Firestore database
- Manage Firebase Authentication
- Access Realtime Database
- View Firebase Storage

## Troubleshooting

### "Permission Denied" Error
- Make sure the service account JSON file path is correct
- Check that the file exists at the specified location
- Verify the file wasn't corrupted during download

### "Project Not Found" Error
- Verify FIREBASE_PROJECT_ID is exactly "arogya-31a6e"
- Check that you're using the right Firebase project

### MCP Server Not Starting
- Make sure you have internet connection (npx needs to download the server)
- Try manually installing: `npm install -g @modelcontextprotocol/server-firebase`

---

## Next Steps After Setup

1. Download the service account key from Firebase Console
2. Save it to `.mcp\firebase-admin-sdk.json`
3. Let me know when done, and I'll update the config
4. Restart VS Code/Antigravity
5. Test the connection!

**Ready to proceed?** Let me know when you've downloaded the service account key! 🔑

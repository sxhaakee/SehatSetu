# Firebase Setup Guide for Aarogya Track

## Step 1: Access Firebase Console
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. You should see your project **"arogya-31a6e"** already created
3. Click on it to open the project dashboard

## Step 2: Enable Firestore Database
1. In the left sidebar, click on **"Build"** → **"Firestore Database"**
2. Click **"Create Database"**
3. Choose **"Start in test mode"** (we'll secure it properly later)
4. Select a location (choose **asia-south1** for India, or closest to your region)
5. Click **"Enable"**
6. Wait for the database to be created (~1 minute)

## Step 3: Set Up Firestore Security Rules
Once your Firestore is created:

1. Click on the **"Rules"** tab at the top
2. Replace the existing rules with the following:

```
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    // Allow read/write access to patients collection
    match /patients/{patientId} {
      allow read, write: if true;
    }
    
    // Allow read/write access to checkups collection
    match /checkups/{checkupId} {
      allow read, write: if true;
    }
  }
}
```

3. Click **"Publish"**

> **Note**: These rules allow anyone to read/write. For production, you should add proper authentication rules.

## Step 4: Create Firestore Indexes (Optional but Recommended)
1. Go to the **"Indexes"** tab
2. Click **"+ Create Index"**
3. Create an index for checkups:
   - Collection ID: `checkups`
   - Fields to index:
     - `timestamp` - Descending
   - Query scope: `Collection`
4. Click **"Create"**
5. Wait for the index to build (~2-3 minutes)

## Step 5: Test Your Connection
1. Your Firebase credentials are already configured in `src/firebase.js`
2. Run your app: `npm run dev`
3. Try registering a patient:
   - Click "Register Patient" button
   - Fill in the form
   - Submit
4. Check Firebase Console → Firestore Database → Data tab
5. You should see a new entry in the `patients` collection!

## Step 6: Production Security Rules (Apply Before Deployment)
When ready to deploy, update your security rules:

```
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    match /patients/{patientId} {
      allow read: if true;  // Anyone can view (for QR codes)
      allow write: if request.auth != null;  // Only authenticated users can edit
    }
    
    match /checkups/{checkupId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

## Troubleshooting

### Issue: "Missing or insufficient permissions"
- **Solution**: Make sure you published the security rules in Step 3

### Issue: "FirebaseError: 7 PERMISSION_DENIED"
- **Solution**: Your security rules are too restrictive. Use the test mode rules from Step 3

### Issue: Data not appearing in Firestore
- **Solution**: 
  1. Check browser console for errors (F12)
  2. Verify your internet connection
  3. Make sure Firestore is enabled in Firebase Console

### Issue: "Failed to get document because the client is offline"
- **Solution**: This is normal for the first load while offline persistence initializes

## Firebase Collections Structure

### `patients` Collection
```
Document ID: auto-generated
Fields:
  - name: string
  - age: string/number
  - village: string
  - status: string ("Stable" | "High Risk" | "Follow-up")
  - bp: string (e.g., "120/80")
  - lastCheckup: string (date or "New Registration")
  - createdAt: timestamp
```

### `checkups` Collection
```
Document ID: auto-generated
Fields:
  - patientId: string
  - patientName: string
  - village: string
  - systolic: string
  - diastolic: string
  - sugar: string
  - weight: string
  - notes: string
  - bp: string (combined)
  - timestamp: timestamp
```

## Next Steps
1. ✅ Complete Steps 1-5 above
2. Test the app by registering a patient
3. Perform a check-up
4. Verify data appears in Firebase Console
5. Ready to deploy!

---
**Need Help?** Check the Firebase Console for any error messages or contact the Firebase support.

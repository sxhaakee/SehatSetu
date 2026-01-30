# Troubleshooting Guide

## "Save Check-up" Button Not Working

### Quick Fix Checklist:

1. **✅ Select a Patient First**
   - Go to the "Patients" tab
   - Click "Start Check-up" button on any patient
   - You'll see the patient's name appear in the check-up form

2. **✅ Enter Required Fields**
   - **Blood Pressure** (both Systolic and Diastolic) is REQUIRED
   - Other fields are optional

3. **✅ Check Your Firebase Setup**
   - Open `FIREBASE_SETUP.md` and complete Steps 1-5
   - Most important: Enable Firestore Database and set security rules

4. **✅ Check Browser Console**
   - Press `F12` to open Developer Tools
   - Click on "Console" tab
   - Look for any red error messages
   - Common errors and solutions below

### Common Error Messages:

#### "Missing or insufficient permissions"
**Solution:** 
1. Go to Firebase Console → Firestore Database → Rules
2. Copy these rules:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /patients/{patientId} {
      allow read, write: if true;
    }
    match /checkups/{checkupId} {
      allow read, write: if true;
    }
  }
}
```
3. Click "Publish"

#### "FirebaseError: No project active"
**Solution:** 
- Make sure you enabled Firestore in Firebase Console
- Check that `src/firebase.js` has your correct credentials

#### "Failed to get document because client is offline"
**Solution:**
- Check your internet connection
- This might appear briefly on first load (normal behavior)
- If it persists, check your network

#### Button shows "Saving..." forever
**Solution:**
- Check browser console for errors
- Most likely a Firebase configuration issue
- Verify Firestore is enabled and rules are set

### Testing Steps:

1. **Register a Test Patient:**
   - Click "Register Patient" button (top right)
   - Fill in: Name: "Test Patient", Age: 30, Village: "Test Village"
   - Submit

2. **Perform a Check-up:**
   - Go to "Patients" tab
   - Find "Test Patient"
   - Click "Start Check-up"
   - Enter BP: Systolic: 120, Diastolic: 80
   - Click "Save Check-up"
   - You should see: "✅ Check-up saved successfully!"

3. **Verify in Firebase:**
   - Open Firebase Console
   - Go to Firestore Database → Data
   - You should see:
     - `patients` collection with "Test Patient"
     - `checkups` collection with the check-up record

### Still Not Working?

**Check the following in order:**

1. **Internet Connection:** Make sure you're online
2. **Firebase Console:** Verify project exists at https://console.firebase.google.com/
3. **Firestore Enabled:** Check Firestore Database shows "Data" tab (not "Get started")
4. **Security Rules:** Verify rules are set (see above)
5. **Browser Console:** Look for specific error messages
6. **Try Different Browser:** Test in Chrome/Edge incognito mode

### Debug Mode:

The app now logs helpful messages to console:
- "Saving checkup for: [Patient Name]" - When save starts
- "Checkup saved with ID: [ID]" - When Firebase accepts the data
- "Patient record updated" - When patient info is updated
- Any errors will show detailed messages

### Contact Support:
If you've tried everything above and it still doesn't work, share:
1. Screenshot of browser console (F12)
2. Screenshot of Firebase Console → Firestore Database
3. Screenshot of the error message you're seeing

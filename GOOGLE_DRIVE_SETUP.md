# Google Drive Integration Setup Guide

## Overview
This guide will help you set up Google OAuth and Drive API integration for CollabStudy. Users will be able to:
- Sign in with their Google account via Supabase
- Upload PDFs to their own Google Drive
- View and manage only their own PDFs
- Preview PDFs directly in the browser

## Prerequisites
- Supabase project (already configured)
- Google Cloud Console account

---

## Step 1: Google Cloud Console Setup

### 1.1 Create a Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click **Select a project** → **New Project**
3. Name it "CollabStudy" (or your preferred name)
4. Click **Create**

### 1.2 Enable Google Drive API
1. In your project, go to **APIs & Services** → **Library**
2. Search for "Google Drive API"
3. Click on it and click **Enable**

### 1.3 Configure OAuth Consent Screen
1. Go to **APIs & Services** → **OAuth consent screen**
2. Choose **External** user type (unless you have a Google Workspace)
3. Click **Create**
4. Fill in the required fields:
   - **App name**: CollabStudy
   - **User support email**: Your email
   - **Developer contact email**: Your email
5. Click **Save and Continue**
6. On the **Scopes** page, click **Add or Remove Scopes**
7. Add these scopes:
   - `https://www.googleapis.com/auth/drive.file`
   - `https://www.googleapis.com/auth/drive.metadata.readonly`
8. Click **Update** → **Save and Continue**
9. Add test users (your email addresses) if needed
10. Click **Save and Continue** → **Back to Dashboard**

### 1.4 Create OAuth 2.0 Credentials
1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth client ID**
3. Choose **Web application**
4. Name it "CollabStudy Web Client"
5. Under **Authorized JavaScript origins**, add:
   ```
   https://zhigbmvogfdxpeomcxom.supabase.co
   ```
6. Under **Authorized redirect URIs**, add:
   ```
   https://zhigbmvogfdxpeomcxom.supabase.co/auth/v1/callback
   ```
7. Click **Create**
8. **Important**: Copy your **Client ID** and **Client Secret**

---

## Step 2: Supabase Configuration

### 2.1 Enable Google Provider
1. Go to your [Supabase Dashboard](https://app.supabase.com/)
2. Select your project
3. Go to **Authentication** → **Providers**
4. Find **Google** and click to expand
5. Enable **Google enabled**
6. Paste your **Google Client ID**
7. Paste your **Google Client Secret**
8. Click **Save**

### 2.2 Configure Additional Scopes
1. In the same Google provider settings
2. Scroll down to **Scopes**
3. Add the following scopes (space-separated):
   ```
   https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/drive.metadata.readonly
   ```
4. Click **Save**

---

## Step 3: Testing the Integration

### 3.1 Test Sign-In
1. Open your CollabStudy app
2. Click **"Sign in with Google"**
3. You should see a Google OAuth consent screen
4. Grant the requested permissions:
   - View and manage Google Drive files created by this app
   - See information about your Google Drive files
5. After authorization, you should be redirected back to the app

### 3.2 Test PDF Upload
1. Once signed in, go to the **Dashboard**
2. Click on the **PDF Library** tab
3. Click **Upload PDF**
4. Select a PDF file from your computer
5. The file should upload to your Google Drive
6. You should see it listed in the library

### 3.3 Test PDF Preview
1. Click the **eye icon** (Visibility) on any PDF
2. A preview dialog should open
3. The PDF should display using Google Drive's preview iframe

---

## Security Features

### ✅ User Isolation
- Files are uploaded to the user's own Google Drive
- Query filters: `'me' in owners` ensures only user's files are shown
- Each user can only see and manage their own PDFs

### ✅ OAuth Token Security
- Access tokens are stored in Supabase session (encrypted)
- Tokens are passed via Authorization header (not in URLs)
- Backend validates tokens on every request

### ✅ File Type Validation
- Frontend accepts only PDF files
- Backend validates MIME type
- File size limited to 10MB

---

## Troubleshooting

### Error: "Access blocked: This app's request is invalid"
- **Solution**: Make sure you've added the correct redirect URI in Google Cloud Console
- The redirect URI must exactly match: `https://vyvfykiyitgaesrmtkfz.supabase.co/auth/v1/callback`

### Error: "No Google Drive access token available"
- **Solution**: Sign out and sign in again to refresh your OAuth token
- Make sure you granted all requested permissions during sign-in

### Error: "Failed to fetch files" or "Failed to upload"
- **Solution**: Check that Google Drive API is enabled in your Google Cloud project
- Verify the scopes are correctly configured in Supabase

### PDFs not showing in library
- **Solution**: Make sure you're only uploading PDF files
- Check the browser console for any error messages
- Verify you granted Drive permissions during sign-in

---

## API Endpoints

### GET `/api/drive/files`
Lists all PDF files owned by the authenticated user.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "files": [
    {
      "id": "file_id",
      "name": "document.pdf",
      "mimeType": "application/pdf",
      "createdTime": "2025-11-22T10:00:00.000Z",
      "webViewLink": "https://drive.google.com/file/d/..."
    }
  ]
}
```

### POST `/api/drive/upload`
Uploads a PDF file to the user's Google Drive.

**Headers:**
```
Authorization: Bearer <access_token>
Content-Type: multipart/form-data
```

**Body:**
```
file: <PDF file>
```

**Response:**
```json
{
  "success": true,
  "file": {
    "id": "file_id",
    "name": "document.pdf",
    "mimeType": "application/pdf",
    "createdTime": "2025-11-22T10:00:00.000Z"
  }
}
```

### DELETE `/api/drive/files/:fileId`
Deletes a file from the user's Google Drive.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "message": "File deleted successfully"
}
```

---

## Important Notes

1. **Provider Token**: The `provider_token` from Supabase session is the Google access token
2. **File Ownership**: Files are stored in the user's personal Drive, not a shared Drive
3. **Permissions**: Users need to grant Drive permissions during first sign-in
4. **Token Refresh**: Supabase handles token refresh automatically
5. **Preview**: PDF preview uses Google Drive's native preview iframe

---

## Next Steps

1. ✅ Complete Google Cloud Console setup
2. ✅ Configure Supabase Google provider
3. ✅ Test sign-in flow
4. ✅ Test PDF upload and preview
5. (Optional) Add file sharing features
6. (Optional) Add folder organization
7. (Optional) Add search functionality

---

## Support

If you encounter any issues:
1. Check the browser console for errors
2. Verify all environment variables are set
3. Ensure Google Drive API is enabled
4. Confirm redirect URIs match exactly
5. Make sure test users are added in OAuth consent screen (during development)

---

## Architecture Summary

```
User Browser
    ↓
Supabase Auth (Google OAuth)
    ↓
CollabStudy Frontend (React)
    ↓
CollabStudy Backend (Express/Node.js)
    ↓
Google Drive API
    ↓
User's Personal Google Drive
```

All files are stored in the user's own Google Drive account, ensuring complete data ownership and privacy.

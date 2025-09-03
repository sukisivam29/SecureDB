# SecureDB - Firebase File Upload Application

SecureDB is a Spring Boot application with Firebase authentication and secure file upload capabilities.

## Features

- User registration and login with email/password
- Firebase Firestore for user data storage
- File upload with 10MB size limit
- User-specific file access control
- JWT token-based authentication

## Setup Instructions

### 1. Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select existing project
3. Go to Project Settings > Service Accounts
4. Click "Generate new private key" to download the service account key
5. Rename the downloaded file to `ServiceAccountKey.json`
6. Place `ServiceAccountKey.json` in `src/main/resources/` directory

### 2. Application Configuration

Update `src/main/resources/application.yml`:

```yaml
firebase:
  storage-bucket: filedb-9d909.appspot.com
```

The configuration is already set up for your Firebase project `filedb-9d909`.

### 3. Database Structure

The application uses two Firestore collections:

#### Credentials Collection (`credentials`)
- Document ID: Random UUID (user ID)
- Fields:
  - `email`: User's email address
  - `password`: Plain text password
  - `userId`: Reference to user ID

#### Users Collection (`users`)
- Document ID: Same UUID as credentials
- Fields:
  - `displayName`: User's display name
  - `createdAt`: Account creation timestamp
  - `lastLoginAt`: Last login timestamp

### 4. Run SecureDB

```bash
mvn spring-boot:run
```

SecureDB will start on `http://localhost:8080`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### User Management
- `GET /api/user/profile` - Get user profile (requires auth)
- `GET /api/user/display-name` - Get user display name (requires auth)

### File Management
- `POST /api/files/upload` - Upload file (requires auth)
- `GET /api/files/list` - List user's files (requires auth)
- `GET /api/files/download/{filename}` - Download file (requires auth)
- `DELETE /api/files/delete/{filename}` - Delete file (requires auth)

## Authentication

All protected endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <firebase-custom-token>
```

## File Storage

- Files are stored in user-specific directories: `uploads/{userId}/`
- File metadata is stored in Firestore `files` collection
- Maximum file size: 10MB
- Supported file types: Images, text files, PDF, Word documents

## Security Features

- User-specific file access control
- Email and password validation
- Firebase custom token authentication
- Separate storage of credentials and user data
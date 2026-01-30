# React Vite Frontend - SSO Integration

This is a React Vite frontend implementation that matches the SSO Integration Guide documentation exactly.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy the environment variables file:
```bash
cp .env.example .env
```

3. Update `.env` with your actual credentials:
```env
VITE_CASDOOR_ENDPOINT=https://sso-npoint.var-meta.com
VITE_CASDOOR_CLIENT_ID=your-client-id
VITE_CASDOOR_APPLICATION_NAME=your-app-name
VITE_CASDOOR_ORGANIZATION_NAME=n-point
VITE_BACKEND_URL=http://localhost:3001
```

## Running

1. Make sure the backend is running on port 3001
2. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## Project Structure

```
frontend-vite/
├── src/
│   ├── lib/
│   │   ├── casdoor.ts      # Casdoor SDK configuration
│   │   └── auth.ts         # Auth utilities and storage helpers
│   ├── context/
│   │   └── AuthContext.tsx # Auth context provider
│   ├── pages/
│   │   ├── Home.tsx        # Home/login page
│   │   ├── Callback.tsx    # OAuth callback handler
│   │   └── Dashboard.tsx   # Protected dashboard page
│   ├── App.tsx             # Main app with routing
│   ├── main.tsx            # Entry point
│   └── index.css           # Global styles
├── package.json
├── vite.config.ts
└── tsconfig.json
```

## Features

- ✅ React Vite setup
- ✅ Casdoor React SDK integration
- ✅ OAuth 2.0 flow handling
- ✅ Silent sign-in support
- ✅ Token storage and management
- ✅ Protected routes
- ✅ Logout functionality

# CollabSpace Frontend - Startup Guide

## Prerequisites

Before running the application, ensure you have the following installed:
- Node.js (v16 or higher)
- npm or yarn
- Angular CLI (optional but recommended)

## Backend Services Setup

Before starting the frontend, you need to start the backend services:

1. Navigate to the backend directory: `cd ../backend`
2. Start all backend services using Docker:
   ```bash
   docker-compose up
   ```
3. Wait for all services to start (especially the API Gateway on port 8080)

## Frontend Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   ng serve
   ```
   
   Or if you don't have Angular CLI installed globally:
   ```bash
   npx ng serve
   ```

3. The application will be available at `http://localhost:4200`

## Available Features

Once the application is running, you can access the following features:

- **Home/Dashboard**: `/dashboard` - Overview of your projects and tasks
- **Projects**: `/projects` - Manage your projects
- **Tasks (List)**: `/tasks` - View your assigned tasks in a list
- **Tasks (Board)**: `/tasks/board` - View and manage tasks in a Kanban board
- **Messages**: `/messages` - Communicate with team members
- **Profile**: `/profile` - Manage your user profile
- **Login**: `/login` - Authenticate to the application
- **Register**: `/register` - Create a new account

## Troubleshooting

### Common Issues:

1. **Cannot connect to backend services**:
   - Make sure the backend services are running
   - Check that the API Gateway is accessible at `http://localhost:8080`
   - Verify the proxy configuration in `proxy.conf.json`

2. **Page not found after refresh**:
   - This is expected behavior due to client-side routing
   - Always start navigation from the home page

3. **Authentication issues**:
   - Clear browser cache and cookies if experiencing login issues
   - Make sure you're registered and logged in

### Development Notes:

- The application uses Angular Material for UI components
- All API calls are proxied through the development server to avoid CORS issues
- Authentication tokens are stored in browser's localStorage
- The application follows a modular architecture with feature modules

## Building for Production

To build the application for production:

```bash
ng build --configuration production
```

The built application will be available in the `dist/` directory.
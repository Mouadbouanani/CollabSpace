# Frontend Features Test Script

## Test Checklist for CollabSpace Frontend Features

### 1. Authentication Features
- [ ] User Registration
- [ ] User Login
- [ ] Protected Routes (Dashboard, Projects, Tasks, Messages, Profile)
- [ ] Logout Functionality

### 2. Dashboard Features
- [ ] Shows user statistics
- [ ] Displays recent projects
- [ ] Displays assigned tasks
- [ ] Navigation to other sections

### 3. Project Management Features
- [ ] Create new project
- [ ] View project list
- [ ] View project details
- [ ] Add members to project
- [ ] View project members
- [ ] Edit project details
- [ ] Delete project

### 4. Task Management Features
- [ ] Create new task
- [ ] View assigned tasks
- [ ] Edit task details
- [ ] Change task status (drag-and-drop on board view)
- [ ] Assign task to user
- [ ] Delete task

### 5. Messaging Features
- [ ] Access project-specific chat
- [ ] Send messages
- [ ] Receive messages
- [ ] View message history

### 6. Notification Features
- [ ] View notifications
- [ ] Mark notifications as read
- [ ] Mark all notifications as read
- [ ] Real-time notification updates

### 7. User Profile Features
- [ ] View profile information
- [ ] Edit profile information
- [ ] Change password option

### 8. Navigation Features
- [ ] Proper navigation between sections
- [ ] User menu with profile and logout
- [ ] Notification dropdown
- [ ] Responsive design

## Backend Integration Points to Verify

### 1. API Endpoints
- [ ] User authentication endpoints (`/api/users/login`, `/api/users/register`)
- [ ] Project endpoints (`/api/projects/*`)
- [ ] Task endpoints (`/api/tasks/*`)
- [ ] Message endpoints (`/api/messages/*`)
- [ ] Notification endpoints (`/api/notifications/*`)

### 2. Microservice Communication
- [ ] API Gateway routing
- [ ] Service discovery via Eureka
- [ ] Cross-service communication

### 3. Data Consistency
- [ ] Proper data synchronization between services
- [ ] Consistent user IDs across services
- [ ] Proper error handling

## Testing Instructions

1. Start the backend services using `docker-compose up`
2. Start the frontend using `ng serve`
3. Navigate to `http://localhost:4200`
4. Register a new user account
5. Log in with the new account
6. Test each feature listed above
7. Verify that data persists across page refreshes
8. Check browser console for any errors
9. Verify API calls in browser network tab
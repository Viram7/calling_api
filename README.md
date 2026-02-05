# FB Call - Backend (Node.js)

Backend API server for the mobile calling application built with Express.js and Socket.IO.

## Features

- User authentication with JWT
- Real-time communication using Socket.IO
- WebRTC signaling for calling
- Call history management
- User management and contacts

## Project Structure

```
backend/
├── models/
│   ├── User.js
│   ├── Call.js
│   └── Contact.js
├── routes/
│   ├── auth.js
│   ├── users.js
│   └── calls.js
├── controllers/
│   ├── authController.js
│   ├── userController.js
│   └── callController.js
├── middleware/
│   ├── auth.js
│   └── validation.js
├── config/
│   └── database.js
├── server.js
├── package.json
└── README.md
```

## Installation

```bash
npm install
```

## Running the Server

### Development

```bash
npm run dev
```

### Production

```bash
npm start
```

## Configuration

Create a `.env` file in the root directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/fb-call
JWT_SECRET=your_secret_key_here
NODE_ENV=development
```

## Database Setup

MongoDB should be running before starting the server. Install MongoDB locally or use MongoDB Atlas (cloud).

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### Users

- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile
- `GET /api/users/:id/contacts` - Get user contacts

### Calls

- `GET /api/calls/history` - Get call history
- `POST /api/calls/log` - Log a call
- `GET /api/calls/:id` - Get call details

## Socket.IO Events

### Emit

- `user-online` - User comes online
- `call-initiate` - Initiate a call
- `call-answer` - Answer incoming call
- `signal` - Send WebRTC signal
- `end-call` - End call

### Listen

- `incoming-call` - Receive incoming call notification
- `call-answered` - Call was answered
- `signal` - Receive WebRTC signal
- `call-ended` - Call was ended
- `user-status` - User status update

## Dependencies

- **express**: Web framework
- **mongoose**: MongoDB ODM
- **socket.io**: Real-time communication
- **jsonwebtoken**: JWT authentication
- **bcryptjs**: Password hashing

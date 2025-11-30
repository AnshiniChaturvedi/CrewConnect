# CrewConnect

A collaborative platform for developers to find teams, create projects, and collaborate on innovative ideas.

## Features

- User authentication and email verification
- Project creation and management
- Team finder and collaboration tools
- Portfolio management
- Real-time messaging
- Activity logging and tracking
- Leaderboard system

## Tech Stack

- **Frontend**: HTML, CSS, JavaScript (Vanilla)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Email Service**: Nodemailer

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/crewconnect.git
cd crewconnect
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
   - Copy `env.template` to `.env`
   - Fill in your MongoDB connection string and other required variables

4. Start the server:
```bash
npm run server
```

5. Open your browser and navigate to `http://localhost:3000`

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```
MONGODB_URI=mongodb://localhost:27017/crewconnect
PORT=3000
JWT_SECRET=your-secret-key-here
EMAIL_USER=your-email@gmail.com
EMAIL_APP_PASSWORD=your-app-password
```

## Project Structure

```
project/
├── models/          # MongoDB models (User, Project, Activity)
├── services/        # Service files (emailService)
├── public/          # Static assets
├── server.js        # Express server
├── app.js           # Frontend JavaScript
├── crewconnect.html # Main HTML file
└── package.json     # Dependencies
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/signin` - User login
- `GET /api/auth/me` - Get current user
- `GET /api/auth/verify-email` - Verify email
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Projects
- `POST /api/projects` - Create project
- `GET /api/projects` - Get all projects
- `GET /api/projects/:id` - Get single project
- `GET /api/projects/user/my-projects` - Get user's projects
- `POST /api/projects/:id/join` - Join project

### Activities
- `GET /api/activities` - Get user activities
- `GET /api/projects/:id/activities` - Get project activities

## Database Collections

- **users** - User accounts and authentication data
- **projects** - Project information and team members
- **activities** - Activity logs and audit trail

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support, email your-email@example.com or open an issue in the repository.


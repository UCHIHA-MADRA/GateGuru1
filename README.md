# GateGuru

GateGuru is an interactive learning platform designed to help students prepare for GATE (Graduate Aptitude Test in Engineering) exams. It features a comprehensive question bank, practice sessions, progress tracking, and personalized notes.

## Features

- **Extensive Question Bank**: Access thousands of GATE questions across multiple subjects
- **Practice Sessions**: Create customized practice sessions based on subjects and difficulty levels
- **Progress Tracking**: Monitor your performance and improvement over time
- **Personal Notes**: Create and manage notes for each subject or topic
- **User Authentication**: Secure login with Google OAuth
- **Responsive Design**: Works on desktop, tablet, and mobile devices

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express
- **Database**: SQLite (development), PostgreSQL (production)
- **Authentication**: Google OAuth
- **ORM**: Drizzle ORM

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm (v7 or higher)

### Installation

1. Clone the repository
   ```
   git clone https://github.com/yourusername/gateguru.git
   cd gateguru
   ```

2. Install dependencies
   ```
   npm install
   ```

3. Set up environment variables
   ```
   cp .env.example .env
   ```
   Edit the `.env` file with your configuration

4. Initialize the database
   ```
   npm run db:init
   ```

5. Start the development server
   ```
   npm run dev
   ```

6. Open your browser and navigate to `http://localhost:5000`

## Development

### Database Migrations

Generate migrations after schema changes:
```
npm run db:generate
```

Apply migrations:
```
npm run db:push
```

### Authentication

In development mode, a mock authentication system is used. You can log in by visiting `/api/auth/dev-login`.

For production, Google OAuth is used. You'll need to set up a Google Cloud project and configure OAuth credentials.

## Production Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions on deploying GateGuru to production environments.

### Quick Production Setup

1. Build the application
   ```
   npm run build
   ```

2. Start the production server
   ```
   npm start
   ```

### Docker Deployment

Build and run with Docker:
```
npm run docker:build
npm run docker:run
```

Or use Docker Compose:
```
npm run docker:compose
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- All the contributors who have helped improve GateGuru
- The GATE exam preparation community for feedback and suggestions
# GateGuru Production Deployment Guide

This guide provides instructions for deploying GateGuru to a production environment.

## Prerequisites

- Node.js (v16 or higher)
- npm (v7 or higher)
- A production server or hosting platform (e.g., Heroku, Vercel, DigitalOcean, AWS, etc.)
- Google Developer account for OAuth authentication

## Setting Up Google OAuth

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Navigate to "APIs & Services" > "Credentials"
4. Click "Create Credentials" > "OAuth client ID"
5. Select "Web application" as the application type
6. Add your production domain to the "Authorized JavaScript origins" (e.g., `https://your-domain.com`)
7. Add your callback URL to the "Authorized redirect URIs" (e.g., `https://your-domain.com/api/auth/google/callback`)
8. Click "Create"
9. Note your Client ID and Client Secret for use in your environment variables

## Environment Variables

Create a `.env` file in the root directory of your project with the following variables:

```
# Database configuration
# For SQLite (not recommended for production):
DATABASE_URL=sqlite://./data/gateguru.db
# For PostgreSQL (recommended for production):
DATABASE_URL=postgres://username:password@hostname:port/database

# Server configuration
PORT=5000
NODE_ENV=production

# Auth configuration
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=https://your-domain.com/api/auth/google/callback

# Session secret (required)
# Generate a strong random string
# Example: openssl rand -base64 32
SESSION_SECRET=your-session-secret
```

## Database Setup

### Option 1: SQLite (Simple but not recommended for production)

1. Create a `data` directory in your project root
2. Run migrations and seed the database:
   ```
   npm run db:init
   ```

### Option 2: PostgreSQL (Recommended for production)

1. Set up a PostgreSQL database on your hosting platform or use a managed service
2. Update the `DATABASE_URL` in your `.env` file
3. Run migrations and seed the database:
   ```
   npm run db:init
   ```

## Building for Production

1. Install dependencies:
   ```
   npm install
   ```

2. Build the application:
   ```
   npm run build
   ```

3. Start the production server:
   ```
   npm start
   ```

## Deployment Options

### Option 1: Traditional VPS/Dedicated Server

1. Clone the repository to your server
2. Set up environment variables
3. Install dependencies: `npm install`
4. Build the application: `npm run build`
5. Start the server: `npm start`
6. Consider using a process manager like PM2:
   ```
   npm install -g pm2
   pm2 start dist/index.js --name gateguru
   ```

### Option 2: Docker

Create a `Dockerfile` in your project root:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

EXPOSE 5000

CMD ["npm", "start"]
```

Build and run the Docker container:

```
docker build -t gateguru .
docker run -p 5000:5000 --env-file .env gateguru
```

### Option 3: Platform as a Service (Heroku, Render, etc.)

Follow the specific deployment instructions for your chosen platform, ensuring you set all required environment variables.

## SSL/HTTPS

For production, always use HTTPS. Options include:

1. Using a reverse proxy like Nginx with Let's Encrypt
2. Using a service that provides SSL (most PaaS platforms)
3. Using a CDN with SSL termination

## Monitoring and Maintenance

- Set up application monitoring (e.g., New Relic, Datadog)
- Configure error tracking (e.g., Sentry)
- Set up regular database backups
- Implement a CI/CD pipeline for automated deployments

## Security Considerations

- Keep all dependencies updated
- Use a strong, unique SESSION_SECRET
- Implement rate limiting for API endpoints
- Consider adding Content Security Policy headers
- Regularly audit your application for security vulnerabilities
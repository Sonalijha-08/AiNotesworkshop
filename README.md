# Collaborative AI Notes Workspace

A premium, full-stack AI-powered notes application built with the MERN stack and Google Gemini AI.

## Features

- **Secure Authentication**: Signup and login with JWT-based persistent sessions.
- **Dynamic Workspace**: Create, edit, and organize notes with tags and categories.
- **Auto-Save**: Never lose a thought with real-time content persistence.
- **AI Integration**:
  - **Summaries**: Generate concise summaries of long notes.
  - **Action Items**: Extract actionable tasks automatically.
  - **Suggested Titles**: Get catchy title suggestions based on content.
- **Productivity Insights**: Dashboard showing total notes, tag usage, AI stats, and weekly activity.
- **Public Sharing**: Generate secure, public-facing links for any note.
- **Premium Design**: Dark mode, glassmorphism, and smooth animations using Framer Motion.

## Tech Stack

- **Frontend**: React.js, Vite, Framer Motion, Lucide Icons, Axios.
- **Backend**: Node.js, Express, MongoDB Atlas, Mongoose.
- **AI**: Google Gemini API (gemini-1.5-flash).
- **Styling**: Vanilla CSS with modern Design System tokens.

## Getting Started

### 1. Clone and Install

```bash
# Server setup
cd server
npm install

# Client setup
cd ../client
npm install
```

### 2. Configuration

Create a `.env` file in the `server` directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_google_gemini_api_key
```

### 3. Run Locally

```bash
# Start Backend (from /server)
npm run dev

# Start Frontend (from /client)
npm run dev
```

## AI Implementation Details

The application uses the `@google/generative-ai` SDK to interact with Gemini 1.5 Flash. It parses raw note content and prompts the AI to return structured JSON data for summaries and action items, which are then persisted in the MongoDB `Note` model.

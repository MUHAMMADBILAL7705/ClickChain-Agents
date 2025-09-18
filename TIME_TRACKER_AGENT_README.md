# Time Tracker Agent Implementation

This document describes the implementation of the Time Tracker Agent tab in the Emma (PayFlow) dashboard.

## Overview

The Time Tracker Agent is a new tab added to the Emma dashboard that provides:
- A chat interface for interacting with the Time Tracker Agent
- Real-time streaming responses using Server-Sent Events (SSE)
- Integration with Google Cloud Agent Engine or local ADK backend
- Session management and history
- Time tracking and timesheet management capabilities

## Architecture

### Components

1. **Time Tracker Agent Tab** (`components/time-tracker/time-tracker-agent.tsx`)
   - Main component that renders the Time Tracker Agent interface
   - Includes status overview, quick actions, and chat interface
   - Follows the same design patterns as other Emma dashboard components

2. **Time Tracker Chat** (`components/time-tracker/time-tracker-chat.tsx`)
   - Custom chat interface specifically for the Time Tracker Agent
   - Handles message display, input, and real-time streaming
   - Uses the Time Tracker streaming manager for API communication

3. **Time Tracker Streaming Manager** (`hooks/useTimeTrackerStreaming.ts`)
   - Custom hook for managing Time Tracker Agent streaming
   - Uses the Time Tracker specific API endpoints
   - Handles message submission and real-time updates

### API Endpoints

1. **Health Check** (`app/api/time-tracker/health/route.ts`)
   - Forwards health checks to the Time Tracker Agent backend
   - Supports both local and cloud deployments

2. **Streaming** (`app/api/time-tracker/run_sse/route.ts`)
   - Handles real-time streaming requests for the Time Tracker Agent
   - Uses the same strategy pattern as PayFlow agent
   - Supports both Agent Engine and local backend deployments

### Configuration

1. **Time Tracker Config** (`lib/agents/time-tracker/config.ts`)
   - Environment-based configuration for Time Tracker Agent
   - Handles deployment detection and endpoint configuration
   - Reuses authentication logic from PayFlow agent

2. **Session Services** (`lib/agents/time-tracker/services/session-service.ts`)
   - Manages session creation and management
   - Supports both Agent Engine and local backend deployments
   - Uses Time Tracker specific app names and configurations

## Integration with Existing System

### Navigation
- Added "Time Tracker Agent" tab to the sidebar navigation
- Uses Clock icon for visual identification
- Positioned between "Issues Queue" and "Agent Logs"

### Design Consistency
- Follows the same color scheme and styling as other Emma components
- Uses the same card layouts and component patterns
- Maintains consistent spacing and typography

### Streaming Architecture
- Reuses the same SSE streaming infrastructure as PayFlow agent
- Uses the same connection manager and stream processing logic
- Supports the same deployment strategies (local backend, Agent Engine)

## Environment Variables

The Time Tracker Agent uses the same environment variables as the PayFlow agent:

```bash
# For local development
BACKEND_URL=http://127.0.0.1:8000
ADK_APP_NAME=app

# For Agent Engine deployment
AGENT_ENGINE_ENDPOINT=https://us-central1-aiplatform.googleapis.com/v1/projects/...
GOOGLE_SERVICE_ACCOUNT_KEY_BASE64=<base64-encoded-service-account-key>

# Optional: Time Tracker specific configuration
TIME_TRACKER_BACKEND_URL=http://127.0.0.1:8001  # If using separate backend
TIME_TRACKER_APP_NAME=time-tracker              # Custom app name
```

## Usage

1. Navigate to the Emma dashboard (`/emma`)
2. Click on the "Time Tracker Agent" tab in the sidebar
3. The interface will show:
   - Agent status and monitoring information
   - Quick actions for common tasks
   - Chat interface for interacting with the agent
4. Start chatting with the Time Tracker Agent about timesheets, time tracking, or time-related issues

## Features

### Status Overview
- Shows last run time and current status
- Displays missing days detected
- Provides quick action buttons for re-triggering and configuration

### Chat Interface
- Real-time streaming responses
- Message history and timeline events
- Error handling and loading states
- Responsive design for different screen sizes

### Session Management
- Automatic session creation
- Session history and persistence
- User and session ID management

## Future Enhancements

1. **Advanced Time Tracking Features**
   - Integration with external time tracking systems (Clockify, Toggl, etc.)
   - Automated timesheet generation
   - Time approval workflows

2. **Enhanced UI Components**
   - Time tracking widgets and charts
   - Calendar integration
   - Report generation interface

3. **Backend Integration**
   - Dedicated Time Tracker Agent backend
   - Specialized time tracking APIs
   - Database integration for time records

## Troubleshooting

### Common Issues

1. **Backend Connection Issues**
   - Check if the backend is running on the correct port
   - Verify environment variables are set correctly
   - Check network connectivity

2. **Authentication Issues**
   - Ensure Google Cloud credentials are properly configured
   - Verify service account permissions
   - Check Agent Engine endpoint configuration

3. **Streaming Issues**
   - Check browser console for errors
   - Verify SSE endpoint is accessible
   - Check network connectivity and CORS settings

### Debug Information

The Time Tracker Agent includes comprehensive logging:
- Connection status and errors
- Message processing and streaming
- Session management operations
- API request/response details

Check the browser console and server logs for detailed debugging information.



/**
 * Session Service for Time Tracker Agent
 * Handles session creation and management for both Agent Engine and local backend deployments
 * Reuses the same pattern as PayFlow agent but with Time Tracker specific configuration
 */

import { getEndpointForPath, getAuthHeaders, shouldUseAgentEngine } from "../config";

/**
 * Gets the ADK app name from environment or defaults
 */
function getAdkAppName(): string {
  return process.env.TIME_TRACKER_APP_NAME || process.env.ADK_APP_NAME || "time-tracker";
}

export interface SessionServiceResult {
  success: boolean;
  sessionId?: string;
  created?: boolean;
  error?: string;
  deploymentType?: string;
}

export interface SessionService {
  createSession(userId: string): Promise<SessionServiceResult>;
}

/**
 * Agent Engine Session Service
 * Handles session creation through Google Cloud Agent Engine API
 */
class AgentEngineSessionService implements SessionService {
  async createSession(userId: string): Promise<SessionServiceResult> {
    try {
      const sessionId = `time-tracker-${userId}-${Date.now()}`;
      const sessionsUrl = getEndpointForPath("", "sessions");

      const authHeaders = await getAuthHeaders();

      const response = await fetch(sessionsUrl, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          user_id: userId,
          app_name: getAdkAppName(),
          state: {},
        }),
      });

      if (response.ok) {
        const result = await response.json();
        return {
          success: true,
          sessionId: result.session_id || sessionId,
          created: true,
          deploymentType: "agent_engine",
        };
      }

      return {
        success: false,
        error: "Agent Engine session creation failed",
        deploymentType: "agent_engine",
      };
    } catch (sessionError) {
      return {
        success: false,
        error: `Agent Engine session creation error: ${
          sessionError instanceof Error
            ? sessionError.message
            : String(sessionError)
        }`,
        deploymentType: "agent_engine",
      };
    }
  }
}

/**
 * Local Backend Session Service
 * Handles session creation through local ADK backend
 */
class LocalBackendSessionService implements SessionService {
  async createSession(userId: string): Promise<SessionServiceResult> {
    try {
      const sessionId = `time-tracker-${userId}-${Date.now()}`;
      const sessionsUrl = getEndpointForPath("/sessions");

      const authHeaders = await getAuthHeaders();

      const response = await fetch(sessionsUrl, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          user_id: userId,
          app_name: getAdkAppName(),
          state: {},
        }),
      });

      if (response.ok) {
        const result = await response.json();
        return {
          success: true,
          sessionId: result.session_id || sessionId,
          created: true,
          deploymentType: "local_backend",
        };
      }

      const errorText = await response.text();
      return {
        success: false,
        error: `Local backend session creation failed: ${response.status} ${errorText}`,
        deploymentType: "local_backend",
      };
    } catch (sessionError) {
      return {
        success: false,
        error: `Local backend session creation error: ${
          sessionError instanceof Error
            ? sessionError.message
            : String(sessionError)
        }`,
        deploymentType: "local_backend",
      };
    }
  }
}

/**
 * Factory function to get the appropriate session service based on deployment configuration
 */
export function getSessionService(): SessionService {
  if (shouldUseAgentEngine()) {
    return new AgentEngineSessionService();
  } else {
    return new LocalBackendSessionService();
  }
}

/**
 * Convenience function to create a session using the appropriate service
 * This function determines the deployment strategy and delegates to the correct service
 */
export async function createSessionWithService(
  userId: string
): Promise<SessionServiceResult> {
  const sessionService = getSessionService();
  return await sessionService.createSession(userId);
}



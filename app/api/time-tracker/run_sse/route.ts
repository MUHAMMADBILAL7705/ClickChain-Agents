import { NextRequest } from "next/server";
import { parseStreamRequest } from "@/lib/agents/payflow/handlers/run-sse-common";
import { createValidationError, createInternalServerError } from "@/lib/agents/payflow/handlers/error-utils";
import { handleAgentEngineStreamRequest } from "@/lib/agents/payflow/handlers/run-sse-agent-engine-handler";
import { handleLocalBackendStreamRequest } from "@/lib/agents/payflow/handlers/run-sse-local-backend-handler";
import { shouldUseAgentEngine } from "@/lib/agents/payflow/config";
import { logStreamRequest } from "@/lib/agents/payflow/handlers/run-sse-common";

export const maxDuration = 300;

/**
 * Time Tracker Agent SSE API Route - Main Orchestrator
 * Uses strategy pattern to delegate to appropriate deployment handler
 * 
 * This endpoint handles streaming requests for the Time Tracker Agent,
 * supporting both local backend and Agent Engine deployments.
 *
 * @param request - The incoming HTTP request
 * @returns Streaming SSE response with real-time data
 */
export async function POST(request: NextRequest): Promise<Response> {
  try {
    // Parse and validate the incoming request
    const { data: requestData, validation } = await parseStreamRequest(request);

    if (!validation.isValid || !requestData) {
      return createValidationError(
        validation.error || "Invalid request format"
      );
    }

    // Determine deployment strategy based on configuration
    const deploymentType = shouldUseAgentEngine()
      ? "agent_engine"
      : "local_backend";

    // Log the incoming request with deployment strategy
    logStreamRequest(
      requestData.sessionId,
      requestData.userId,
      requestData.message,
      deploymentType
    );

    // Delegate to appropriate deployment strategy handler
    if (deploymentType === "agent_engine") {
      return await handleAgentEngineStreamRequest(requestData);
    } else {
      return await handleLocalBackendStreamRequest(requestData);
    }
  } catch (error) {
    // Handle any unexpected errors at the top level
    return createInternalServerError(
      "Failed to process Time Tracker Agent streaming request",
      error
    );
  }
}

/**
 * Handle preflight requests for CORS
 * @returns CORS headers for preflight requests
 */
export async function OPTIONS(): Promise<Response> {
  return new Response(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}

"use client";

import { useCallback, useEffect } from "react";
import { useStreaming } from "@/hooks/useStreaming";
import { useBackendHealth } from "@/hooks/useBackendHealth";
import { Message } from "@/types";
import { ProcessedEvent } from "@/components/ActivityTimeline";

interface TimeTrackerStreamingManagerProps {
  userId: string;
  sessionId: string;
  onMessageUpdate: (message: Message) => void;
  onEventUpdate: (messageId: string, event: ProcessedEvent) => void;
  onWebsiteCountUpdate: (count: number) => void;
  onLoadingChange?: (isLoading: boolean) => void;
}

export interface TimeTrackerStreamingManagerReturn {
  isLoading: boolean;
  currentAgent: string;
  submitMessage: (message: string) => Promise<void>;
}

/**
 * Time Tracker Streaming management hook that coordinates SSE streaming
 * Uses the useStreaming hook for stream processing and useBackendHealth for retry logic
 * Customized for Time Tracker Agent API endpoints
 */
export function useTimeTrackerStreamingManager({
  userId,
  sessionId,
  onMessageUpdate,
  onEventUpdate,
  onWebsiteCountUpdate,
  onLoadingChange,
}: TimeTrackerStreamingManagerProps): TimeTrackerStreamingManagerReturn {
  const { retryWithBackoff } = useBackendHealth();

  const { isLoading, currentAgent, startStream } =
    useStreaming(retryWithBackoff);

  // Notify parent of loading state changes
  useEffect(() => {
    if (onLoadingChange) {
      onLoadingChange(isLoading);
    }
  }, [isLoading, onLoadingChange]);

  // Submit a message for streaming using Time Tracker API endpoint
  const submitMessage = useCallback(
    async (message: string): Promise<void> => {
      if (!message.trim() || !userId || !sessionId) {
        throw new Error("Message, userId, and sessionId are required");
      }

      const apiPayload = {
        message: message.trim(),
        userId,
        sessionId,
      };

      try {
        // Use Time Tracker specific API endpoint
        await startStream(
          apiPayload,
          onMessageUpdate,
          onEventUpdate,
          onWebsiteCountUpdate,
          "/api/time-tracker/run_sse" // Custom endpoint for Time Tracker Agent
        );
      } catch (error) {
        console.error("Time Tracker streaming error:", error);
        throw error;
      }
    },
    [
      userId,
      sessionId,
      startStream,
      onMessageUpdate,
      onEventUpdate,
      onWebsiteCountUpdate,
    ]
  );

  return {
    isLoading,
    currentAgent,
    submitMessage,
  };
}



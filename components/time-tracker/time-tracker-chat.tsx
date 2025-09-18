"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useTimeTrackerStreamingManager } from "@/hooks/useTimeTrackerStreaming";
import { Message } from "@/types";
import { ProcessedEvent } from "@/components/ActivityTimeline";
import { Send, Clock, User, Bot } from "lucide-react";

interface TimeTrackerChatProps {
  userId: string;
  sessionId: string;
}

export default function TimeTrackerChat({ userId, sessionId }: TimeTrackerChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageEvents, setMessageEvents] = useState<Map<string, ProcessedEvent[]>>(new Map());
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentAgent] = useState("");
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollViewport = scrollAreaRef.current.querySelector(
        "[data-radix-scroll-area-viewport]"
      );
      if (scrollViewport) {
        scrollViewport.scrollTop = scrollViewport.scrollHeight;
      }
    }
  }, [messages]);

  // Streaming manager
  const streamingManager = useTimeTrackerStreamingManager({
    userId,
    sessionId,
    onMessageUpdate: (message: Message) => {
      setMessages((prev) => {
        const existingMessage = prev.find((msg) => msg.id === message.id);
        if (existingMessage) {
          return prev.map((msg) =>
            msg.id === message.id ? { ...existingMessage, ...message } : msg
          );
        } else {
          return [...prev, { ...message, timestamp: message.timestamp || new Date() }];
        }
      });
    },
    onEventUpdate: (messageId: string, event: ProcessedEvent) => {
      // Skip event updates - we don't want to show thinking indicators
    },
    onWebsiteCountUpdate: () => {
      // Not used in Time Tracker context
    },
    onLoadingChange: setIsLoading,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isLoading) return;

    const message = inputMessage.trim();
    setInputMessage("");

    // Add user message to chat immediately
    const userMessage: Message = {
      type: "human",
      content: message,
      id: `user-${Date.now()}`,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);

    try {
      await streamingManager.submitMessage(message);
    } catch (error) {
      console.error("Error submitting message:", error);
      // Add error message to chat with more specific error info
      const errorMessage: Message = {
        type: "ai",
        content: `Sorry, I encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}. Please check your Agent Engine configuration and try again.`,
        id: `error-${Date.now()}`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    }
  };

  const formatTime = (timestamp: Date) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="h-full flex flex-col">
      {/* Chat Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-blue-400" />
          <span className="text-white font-medium">Time Tracker Assistant</span>
          {currentAgent && (
            <Badge variant="outline" className="border-blue-400/30 text-blue-400">
              {currentAgent}
            </Badge>
          )}
        </div>
        {isLoading && (
          <div className="flex items-center gap-2 text-blue-400">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
            <span className="text-sm">Thinking...</span>
          </div>
        )}
      </div>

      {/* Messages Area */}
      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="text-center text-white/70 py-8">
              <Clock className="h-12 w-12 mx-auto mb-4 text-blue-400/50" />
              <p className="text-lg font-medium">Welcome to Time Tracker Assistant</p>
              <p className="text-sm">Ask me about timesheets, time tracking, or any time-related questions.</p>
            </div>
          ) : (
            messages.map((message) => (
              <div key={message.id} className="flex gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  message.type === "human" 
                    ? "bg-blue-500" 
                    : "bg-gray-600"
                }`}>
                  {message.type === "human" ? (
                    <User className="h-4 w-4 text-white" />
                  ) : (
                    <Bot className="h-4 w-4 text-white" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-white">
                      {message.type === "human" ? "You" : "Time Tracker Agent"}
                    </span>
                    <span className="text-xs text-white/50">
                      {formatTime(message.timestamp)}
                    </span>
                  </div>
                  <div className="text-white/90 whitespace-pre-wrap">
                    {message.content}
                  </div>
                  
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="p-4 border-t border-white/10">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Ask about timesheets, time tracking, or time-related issues..."
            className="flex-1 bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
            disabled={isLoading}
          />
          <Button
            type="submit"
            disabled={!inputMessage.trim() || isLoading}
            style={{ backgroundColor: "#0583f2" }}
            className="text-white"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}

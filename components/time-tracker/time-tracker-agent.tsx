"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import TimeTrackerChat from "./time-tracker-chat";
import { Clock, Play, Settings, RefreshCw, Activity } from "lucide-react";

export default function TimeTrackerAgent() {
  const [lastRun, setLastRun] = useState("2025-01-15T14:30:00Z");
  const [missingDays] = useState(["2025-01-13", "2025-01-10"]);
  const [isActive, setIsActive] = useState(true);
  
  // Generate a unique user ID and session ID for the Time Tracker Agent
  const userId = `time-tracker-user-${Date.now()}`;
  const sessionId = `time-tracker-session-${Date.now()}`;

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Clock className="h-6 w-6" />
            Time Tracker Agent
          </h2>
          <p className="text-white/70">Intelligent time tracking and timesheet management</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge className={`${isActive ? 'bg-green-500' : 'bg-gray-500'} text-white`}>
            {isActive ? 'Active' : 'Inactive'}
          </Badge>
          <Button
            size="sm"
            onClick={() => setIsActive(!isActive)}
            style={{ backgroundColor: "#0583f2" }}
            className="text-white"
          >
            {isActive ? 'Pause' : 'Resume'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Agent Status */}
        <div className="lg:col-span-1">
          <Card style={{ backgroundColor: "#1F2937" }} className="border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Agent Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <div className="text-sm font-medium text-white/70">Last Run</div>
                  <p className="text-sm text-white">{new Date(lastRun).toLocaleString()}</p>
                </div>
                <div>
                  <div className="text-sm font-medium text-white/70">Status</div>
                  <p className="text-sm text-green-400">Monitoring</p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => setLastRun(new Date().toISOString())}
                  style={{ backgroundColor: "#0583f2" }}
                  className="text-white"
                >
                  <Play className="mr-2 h-4 w-4" />
                  Re-trigger
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card style={{ backgroundColor: "#1F2937" }} className="border-white/10 mt-4">
            <CardHeader>
              <CardTitle className="text-white">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button 
                variant="outline" 
                className="w-full justify-start border-white/30 text-white hover:bg-white/10 bg-transparent"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Sync Timesheets
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start border-white/30 text-white hover:bg-white/10 bg-transparent"
              >
                <Clock className="mr-2 h-4 w-4" />
                Generate Report
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Chat Interface */}
        <div className="lg:col-span-3">
          <Card style={{ backgroundColor: "#1F2937" }} className="border-white/10 h-[600px]">
            <CardHeader>
              <CardTitle className="text-white">Time Tracker Assistant</CardTitle>
              <p className="text-white/70 text-sm">
                Chat with the Time Tracker Agent to manage timesheets, track hours, and resolve time-related issues.
              </p>
            </CardHeader>
            <CardContent className="p-0 h-[calc(100%-80px)]">
              <TimeTrackerChat userId={userId} sessionId={sessionId} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

"use client";

import { Bell, Lock, Sparkles } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function SettingDashboard() {
  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            <CardTitle>Notifications</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Receive updates when repository indexing changes or chat sessions finish.
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center gap-2">
            <Lock className="h-4 w-4" />
            <CardTitle>Security</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            GitHub access is connected through your authenticated session and kept secure.
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            <CardTitle>Automation</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Keep repository indexing running in the background to keep your context fresh.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

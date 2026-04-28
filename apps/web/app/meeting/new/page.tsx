// app/meeting/new/page.tsx
// New meeting creation page — creates and redirects to the meeting room

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Video, Loader2, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SessionProvider } from "next-auth/react";

const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

function NewMeetingContent() {
  const { data: session } = useSession();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  async function handleCreate() {
    setIsCreating(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/v1/meetings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${(session as any)?.accessToken}`,
        },
        body: JSON.stringify({ title: title || "New Meeting" }),
      });
      const data = await res.json();
      if (data.success) {
        router.push(`/meeting/${data.data.meetingId}`);
      }
    } catch (err) {
      console.error("Create error:", err);
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center mx-auto mb-4">
            <Video className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl">Create Meeting</CardTitle>
          <p className="text-sm text-zinc-400 mt-1">Set up your meeting and invite participants</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="meeting-title">Meeting Title (optional)</Label>
            <Input
              id="meeting-title"
              placeholder="e.g., Team standup"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <Button
            onClick={handleCreate}
            disabled={isCreating}
            className="w-full h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600"
            id="create-meeting-submit"
          >
            {isCreating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Video className="w-4 h-4 mr-2" />}
            {isCreating ? "Creating..." : "Start Meeting"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export default function NewMeetingPage() {
  return (
    <SessionProvider>
      <NewMeetingContent />
    </SessionProvider>
  );
}

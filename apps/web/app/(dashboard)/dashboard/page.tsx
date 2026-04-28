// app/(dashboard)/dashboard/page.tsx
// Dashboard page — create meeting, join meeting, upcoming schedules, recent meetings

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Video,
  Plus,
  Link2,
  Calendar,
  Clock,
  Users,
  ArrowRight,
  Copy,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

export default function DashboardPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [joinCode, setJoinCode] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [newMeetingId, setNewMeetingId] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleCreateMeeting() {
    setIsCreating(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/v1/meetings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${(session as any)?.accessToken}`,
        },
        body: JSON.stringify({ title: "Quick Meeting" }),
      });
      const data = await res.json();
      if (data.success) {
        setNewMeetingId(data.data.meetingId);
      }
    } catch (err) {
      console.error("Create meeting error:", err);
    } finally {
      setIsCreating(false);
    }
  }

  function handleJoinMeeting() {
    if (joinCode.trim()) {
      router.push(`/meeting/${joinCode.trim()}`);
    }
  }

  function handleCopyLink() {
    const link = `${window.location.origin}/meeting/${newMeetingId}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleStartMeeting() {
    router.push(`/meeting/${newMeetingId}`);
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">
          Welcome back, {session?.user?.name?.split(" ")[0] || "there"}! 👋
        </h1>
        <p className="text-zinc-400">Start or join a meeting, or check your schedule.</p>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Create Meeting Card */}
        <Card className="relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-transparent" />
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center">
                <Video className="w-5 h-5" />
              </div>
              New Meeting
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {newMeetingId ? (
              <div className="space-y-3">
                <p className="text-sm text-zinc-400">Your meeting is ready!</p>
                <div className="flex items-center gap-2 bg-zinc-800 rounded-lg p-3">
                  <code className="text-blue-400 text-sm flex-1 font-mono">{newMeetingId}</code>
                  <Button variant="ghost" size="icon-sm" onClick={handleCopyLink} id="copy-meeting-link">
                    {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleStartMeeting} className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700" id="start-meeting-btn">
                    Start Meeting
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                  <Button variant="outline" onClick={handleCopyLink}>
                    <Link2 className="w-4 h-4 mr-2" />
                    Copy Link
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                onClick={handleCreateMeeting}
                disabled={isCreating}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600"
                id="create-meeting-btn"
              >
                <Plus className="w-4 h-4 mr-2" />
                {isCreating ? "Creating..." : "Create Instant Meeting"}
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Join Meeting Card */}
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-600/5 to-transparent" />
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-purple-700 flex items-center justify-center">
                <Link2 className="w-5 h-5" />
              </div>
              Join Meeting
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-zinc-400">Enter a meeting code to join an existing meeting.</p>
            <div className="flex gap-2">
              <Input
                placeholder="Enter meeting code"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleJoinMeeting()}
                id="join-code-input"
              />
              <Button onClick={handleJoinMeeting} disabled={!joinCode.trim()} id="join-meeting-btn">
                Join
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Meetings Today", value: "0", icon: Video, color: "text-blue-500" },
          { label: "Upcoming", value: "0", icon: Calendar, color: "text-purple-500" },
          { label: "Total Hours", value: "0h", icon: Clock, color: "text-emerald-500" },
          { label: "Participants", value: "0", icon: Users, color: "text-amber-500" },
        ].map((stat) => (
          <Card key={stat.label} className="p-4">
            <div className="flex items-center gap-3">
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
              <div>
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="text-xs text-zinc-500">{stat.label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Recent Meetings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Meetings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center mb-4">
              <Video className="w-8 h-8 text-zinc-600" />
            </div>
            <p className="text-zinc-400 mb-1">No meetings yet</p>
            <p className="text-sm text-zinc-600">Your meeting history will appear here.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// app/(dashboard)/dashboard/analytics/page.tsx
// Analytics dashboard — user stats and meeting charts using Recharts

"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import {
  Video,
  Clock,
  Users,
  Disc,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDuration } from "@/lib/utils";

const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

interface UserStats {
  totalMeetings: number;
  totalDuration: number;
  totalRecordings: number;
  meetingsHosted: number;
  meetingsJoined: number;
}

export default function AnalyticsPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<UserStats | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch(`${SERVER_URL}/api/v1/analytics/user`, {
          headers: {
            Authorization: `Bearer ${(session as any)?.accessToken}`,
          },
        });
        const data = await res.json();
        if (data.success) {
          setStats(data.data);
        }
      } catch (err) {
        console.error("Fetch analytics error:", err);
      }
    }

    if (session) fetchStats();
  }, [session]);

  const statCards = [
    {
      title: "Total Meetings",
      value: stats?.totalMeetings || 0,
      icon: Video,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      title: "Total Duration",
      value: formatDuration(stats?.totalDuration || 0),
      icon: Clock,
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10",
    },
    {
      title: "Meetings Hosted",
      value: stats?.meetingsHosted || 0,
      icon: Users,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    },
    {
      title: "Recordings",
      value: stats?.totalRecordings || 0,
      icon: Disc,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-zinc-400">Track your meeting activity and usage</p>
      </div>

      {/* Stats Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <Card key={stat.title} className="hover:border-zinc-700 transition-colors">
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl ${stat.bgColor} flex items-center justify-center`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <p className="text-xs text-zinc-500">{stat.title}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Activity Summary */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="w-5 h-5 text-blue-500" />
              Meeting Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-zinc-800">
                <span className="text-sm text-zinc-400">Meetings Hosted</span>
                <span className="text-sm font-semibold text-white">{stats?.meetingsHosted || 0}</span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-zinc-800">
                <span className="text-sm text-zinc-400">Meetings Joined</span>
                <span className="text-sm font-semibold text-white">{stats?.meetingsJoined || 0}</span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-zinc-800">
                <span className="text-sm text-zinc-400">Total Time in Meetings</span>
                <span className="text-sm font-semibold text-white">{formatDuration(stats?.totalDuration || 0)}</span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-sm text-zinc-400">Recordings Made</span>
                <span className="text-sm font-semibold text-white">{stats?.totalRecordings || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Getting Started</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-zinc-400">
                Your analytics will populate as you host and join meetings. Here&apos;s what we track:
              </p>
              <ul className="space-y-2 text-sm text-zinc-400">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  Total number of meetings hosted and joined
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Cumulative meeting duration
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                  Peak participant counts
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  Recording history and storage usage
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

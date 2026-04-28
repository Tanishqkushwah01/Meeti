// app/(dashboard)/schedule/page.tsx
// Schedule page — create and view upcoming scheduled meetings

"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Calendar,
  Clock,
  Users,
  Plus,
  Trash2,
  Video,
  Loader2,
  Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ScheduleData } from "@/types";

const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

const scheduleSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
  description: z.string().max(500).optional().or(z.literal("")),
  scheduledAt: z.string().min(1, "Date and time required"),
  timezone: z.string().min(1, "Timezone is required"),
  invitees: z.string().optional().or(z.literal("")),
});

type ScheduleFormData = z.infer<typeof scheduleSchema>;

export default function SchedulePage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [schedules, setSchedules] = useState<ScheduleData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ScheduleFormData>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: { timezone: Intl.DateTimeFormat().resolvedOptions().timeZone },
  });

  useEffect(() => {
    fetchSchedules();
  }, []);

  async function fetchSchedules() {
    try {
      const res = await fetch(`${SERVER_URL}/api/v1/schedules`, {
        headers: {
          Authorization: `Bearer ${(session as any)?.accessToken}`,
        },
      });
      const data = await res.json();
      if (data.success) {
        setSchedules(data.data);
      }
    } catch (err) {
      console.error("Fetch schedules error:", err);
    }
  }

  async function onSubmit(formData: ScheduleFormData) {
    setIsLoading(true);
    try {
      const invitees = formData.invitees
        ? formData.invitees.split(",").map((e) => e.trim()).filter(Boolean)
        : [];

      const res = await fetch(`${SERVER_URL}/api/v1/schedules`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${(session as any)?.accessToken}`,
        },
        body: JSON.stringify({
          ...formData,
          invitees,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSchedules((prev) => [...prev, data.data]);
        reset();
        setShowForm(false);
      }
    } catch (err) {
      console.error("Create schedule error:", err);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await fetch(`${SERVER_URL}/api/v1/schedules/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${(session as any)?.accessToken}`,
        },
      });
      setSchedules((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      console.error("Delete schedule error:", err);
    }
  }

  async function handleStartScheduled(schedule: ScheduleData) {
    try {
      const res = await fetch(`${SERVER_URL}/api/v1/meetings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${(session as any)?.accessToken}`,
        },
        body: JSON.stringify({ title: schedule.title }),
      });
      const data = await res.json();
      if (data.success) {
        router.push(`/meeting/${data.data.meetingId}`);
      }
    } catch (err) {
      console.error("Start scheduled meeting error:", err);
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Schedule</h1>
          <p className="text-zinc-400">Plan and manage your upcoming meetings</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} id="toggle-schedule-form">
          <Plus className="w-4 h-4 mr-2" />
          Schedule Meeting
        </Button>
      </div>

      {/* Schedule Form */}
      {showForm && (
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle>Schedule a New Meeting</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Meeting Title</Label>
                  <Input id="title" placeholder="Team standup" {...register("title")} />
                  {errors.title && <p className="text-xs text-red-400">{errors.title.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="scheduledAt">Date & Time</Label>
                  <Input id="scheduledAt" type="datetime-local" {...register("scheduledAt")} />
                  {errors.scheduledAt && <p className="text-xs text-red-400">{errors.scheduledAt.message}</p>}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description (optional)</Label>
                <Input id="description" placeholder="Brief description..." {...register("description")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="invitees">Invitees (comma-separated emails)</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <Input id="invitees" placeholder="john@example.com, jane@example.com" className="pl-10" {...register("invitees")} />
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" type="button" onClick={() => setShowForm(false)}>Cancel</Button>
                <Button type="submit" disabled={isLoading} id="schedule-submit">
                  {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Schedule
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Upcoming Schedules */}
      <div className="space-y-4">
        {schedules.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center mb-4">
                  <Calendar className="w-8 h-8 text-zinc-600" />
                </div>
                <p className="text-zinc-400 mb-1">No scheduled meetings</p>
                <p className="text-sm text-zinc-600">Click &quot;Schedule Meeting&quot; to plan your next call.</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          schedules.map((schedule) => (
            <Card key={schedule._id} className="hover:border-zinc-700 transition-colors">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-600/10 flex items-center justify-center shrink-0">
                      <Video className="w-6 h-6 text-blue-500" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{schedule.title}</h3>
                      {schedule.description && (
                        <p className="text-sm text-zinc-500 mt-1">{schedule.description}</p>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-xs text-zinc-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(schedule.scheduledAt).toLocaleString()}
                        </span>
                        {schedule.invitees.length > 0 && (
                          <span className="flex items-center gap-1">
                            <Users className="w-3.5 h-3.5" />
                            {schedule.invitees.length} invitee{schedule.invitees.length > 1 ? "s" : ""}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" onClick={() => handleStartScheduled(schedule)}>
                      Start
                    </Button>
                    <Button size="icon-sm" variant="ghost" onClick={() => handleDelete(schedule._id)}>
                      <Trash2 className="w-4 h-4 text-zinc-500 hover:text-red-400" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

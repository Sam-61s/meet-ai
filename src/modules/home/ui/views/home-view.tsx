"use client";

import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import {
  BotIcon,
  CalendarIcon,
  CheckCircle2Icon,
  PlusIcon,
  VideoIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GeneratedAvatar } from "@/components/generated-awatar";
import { NewMeetingDialog } from "@/modules/meetings/ui/components/new-meeting-dialog";
import { NewAgentDialog } from "@/modules/agents/ui/components/new-agent-dialog";

const statusColorMap: Record<string, string> = {
  upcoming: "bg-yellow-500/20 text-yellow-800 border-yellow-800/5",
  active: "bg-blue-500/20 text-blue-800 border-blue-800/5",
  completed: "bg-emerald-500/20 text-emerald-800 border-emerald-800/5",
  processing: "bg-gray-300/20 text-gray-800 border-gray-800/5",
  cancelled: "bg-rose-500/20 text-rose-800 border-rose-800/5",
};

interface RecentMeeting {
  id: string;
  name: string;
  status: string;
  createdAt: Date;
  agentId: string;
  agentName: string;
}

interface HomeViewProps {
  userName: string;
  userImage: string | null;
  stats: {
    totalMeetings: number;
    upcomingMeetings: number;
    completedMeetings: number;
    totalAgents: number;
  };
  recentMeetings: RecentMeeting[];
}

export const HomeView = ({
  userName,
  userImage,
  stats,
  recentMeetings,
}: HomeViewProps) => {
  const [newMeetingOpen, setNewMeetingOpen] = useState(false);
  const [newAgentOpen, setNewAgentOpen] = useState(false);

  const statCards = [
    {
      label: "Total Meetings",
      value: stats.totalMeetings,
      icon: VideoIcon,
      color: "text-blue-600",
      bg: "bg-blue-500/10",
    },
    {
      label: "Upcoming",
      value: stats.upcomingMeetings,
      icon: CalendarIcon,
      color: "text-yellow-600",
      bg: "bg-yellow-500/10",
    },
    {
      label: "Completed",
      value: stats.completedMeetings,
      icon: CheckCircle2Icon,
      color: "text-emerald-600",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Total Agents",
      value: stats.totalAgents,
      icon: BotIcon,
      color: "text-purple-600",
      bg: "bg-purple-500/10",
    },
  ];

  return (
    <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto w-full">
      {/* Welcome Banner */}
      <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
        {userImage ? (
          <Avatar className="size-12 sm:size-14 shrink-0">
            <AvatarImage src={userImage} alt={userName} />
            <AvatarFallback>{userName.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
        ) : (
          <GeneratedAvatar
            seed={userName}
            variant="initials"
            className="size-12 sm:size-14 shrink-0"
          />
        )}
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight truncate">
            Welcome back, {userName.split(" ")[0]}
          </h1>
          <p className="text-sm text-muted-foreground">
            Here&apos;s an overview of your meetings and agents.
          </p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
        {statCards.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-0 p-4 sm:p-6">
              <CardDescription className="text-xs sm:text-sm font-medium leading-tight">
                {stat.label}
              </CardDescription>
              <div className={cn("rounded-md p-1.5 sm:p-2 shrink-0", stat.bg)}>
                <stat.icon className={cn("size-3.5 sm:size-4", stat.color)} />
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-1 sm:p-6 sm:pt-2">
              <p className="text-2xl sm:text-3xl font-bold tracking-tight">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Recent Meetings */}
        <Card className="lg:col-span-2">
          <CardHeader className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base sm:text-lg">Recent Meetings</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/meetings">View all</Link>
              </Button>
            </div>
            <CardDescription>
              Your last {recentMeetings.length} meetings
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
            {recentMeetings.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">
                No meetings yet. Create your first one!
              </p>
            ) : (
              <div className="space-y-2 sm:space-y-3">
                {recentMeetings.map((meeting) => (
                  <Link
                    key={meeting.id}
                    href={`/meetings/${meeting.id}`}
                    className="flex items-center justify-between rounded-lg border p-2.5 sm:p-3 hover:bg-accent/50 transition-colors gap-2"
                  >
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                      <GeneratedAvatar
                        seed={meeting.agentName}
                        variant="botttsNeutral"
                        className="size-8 sm:size-9 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-medium truncate capitalize">
                          {meeting.name}
                        </p>
                        <p className="text-xs text-muted-foreground truncate capitalize">
                          {meeting.agentName}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                      <Badge
                        variant="outline"
                        className={cn(
                          "capitalize text-xs px-1.5 py-0",
                          statusColorMap[meeting.status]
                        )}
                      >
                        {meeting.status}
                      </Badge>
                      <span className="text-xs text-muted-foreground hidden md:inline whitespace-nowrap">
                        {format(new Date(meeting.createdAt), "MMM d, yyyy")}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="text-base sm:text-lg">Quick Actions</CardTitle>
            <CardDescription>Jump right in</CardDescription>
          </CardHeader>
          <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0 flex flex-col gap-2 sm:gap-3">
            <Button
              className="w-full justify-start gap-2"
              onClick={() => setNewMeetingOpen(true)}
            >
              <PlusIcon className="size-4 shrink-0" />
              New Meeting
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start gap-2"
              onClick={() => setNewAgentOpen(true)}
            >
              <PlusIcon className="size-4 shrink-0" />
              New Agent
            </Button>
            <Button variant="outline" className="w-full justify-start gap-2" asChild>
              <Link href="/meetings">
                <VideoIcon className="size-4 shrink-0" />
                View All Meetings
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-2" asChild>
              <Link href="/agents">
                <BotIcon className="size-4 shrink-0" />
                View All Agents
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <NewMeetingDialog open={newMeetingOpen} onOpenChange={setNewMeetingOpen} />
      <NewAgentDialog open={newAgentOpen} onOpenChange={setNewAgentOpen} />
    </div>
  );
};

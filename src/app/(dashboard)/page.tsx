import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq, desc, count, and } from "drizzle-orm";

import { auth } from "@/lib/auth";
import { db } from "@/db";
import { agents, meetings } from "@/db/schema";
import { HomeView } from "@/modules/home/ui/views/home-view";

const Page = async () => {
  let session;
  try {
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch {
    redirect("/sign-in");
  }

  if (!session) {
    redirect("/sign-in");
  }

  const userId = session.user.id;

  let totalMeetings = { value: 0 };
  let upcomingMeetings = { value: 0 };
  let completedMeetings = { value: 0 };
  let totalAgents = { value: 0 };
  let recentMeetings: {
    id: string;
    name: string;
    status: string;
    createdAt: Date;
    agentId: string;
    agentName: string;
  }[] = [];

  try {
    const [
      [tm],
      [um],
      [cm],
      [ta],
      rm,
    ] = await Promise.all([
      db.select({ value: count() }).from(meetings).where(eq(meetings.userId, userId)),
      db.select({ value: count() }).from(meetings).where(and(eq(meetings.userId, userId), eq(meetings.status, "upcoming"))),
      db.select({ value: count() }).from(meetings).where(and(eq(meetings.userId, userId), eq(meetings.status, "completed"))),
      db.select({ value: count() }).from(agents).where(eq(agents.userId, userId)),
      db
        .select({
          id: meetings.id,
          name: meetings.name,
          status: meetings.status,
          createdAt: meetings.createdAt,
          agentId: meetings.agentId,
          agentName: agents.name,
        })
        .from(meetings)
        .innerJoin(agents, eq(meetings.agentId, agents.id))
        .where(eq(meetings.userId, userId))
        .orderBy(desc(meetings.createdAt))
        .limit(5),
    ]);
    if (tm) totalMeetings = tm;
    if (um) upcomingMeetings = um;
    if (cm) completedMeetings = cm;
    if (ta) totalAgents = ta;
    recentMeetings = rm;
  } catch {
    // DB temporarily unreachable (Neon cold start) — show empty state
  }

  return (
    <HomeView
      userName={session.user.name}
      userImage={session.user.image ?? null}
      stats={{
        totalMeetings: totalMeetings?.value ?? 0,
        upcomingMeetings: upcomingMeetings?.value ?? 0,
        completedMeetings: completedMeetings?.value ?? 0,
        totalAgents: totalAgents?.value ?? 0,
      }}
      recentMeetings={recentMeetings}
    />
  );
};

export default Page;

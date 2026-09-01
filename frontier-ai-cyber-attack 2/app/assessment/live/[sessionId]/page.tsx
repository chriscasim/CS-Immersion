import { FacilitatorLogin } from "../../../../components/assessment/FacilitatorLogin";
import { RoomDashboard } from "../../../../components/assessment/RoomDashboard";
import { aggregateRoom } from "../../../../lib/assessment/aggregate";
import { isFacilitatorAuthorized } from "../../../../lib/assessment/auth";
import { getResponses, getSession, supabaseConfigured } from "../../../../lib/assessment/repository";

export default async function LiveRoomPage({ params }: { params: Promise<{ sessionId: string }> }) {
  if (!(await isFacilitatorAuthorized())) return <FacilitatorLogin/>;
  const { sessionId } = await params;
  const session = await getSession(sessionId);
  if (!session) return <main className="participant-shell status-screen"><b>SESSION NOT FOUND</b><p>Return to session management and create a new live session.</p></main>;
  const aggregate = aggregateRoom(await getResponses(sessionId));
  return <RoomDashboard initialSession={session} initialAggregate={aggregate} realtimeEnabled={supabaseConfigured && Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)}/>;
}

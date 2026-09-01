import { AssessmentFlow } from "../../../components/assessment/AssessmentFlow";

export default async function LiveAssessmentPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  return <AssessmentFlow sessionId={sessionId}/>;
}

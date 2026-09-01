import { demoFacilitatorOpen, isFacilitatorAuthorized } from "../../../lib/assessment/auth";
import { FacilitatorLogin } from "../../../components/assessment/FacilitatorLogin";
import { SessionManager } from "../../../components/assessment/SessionManager";

export const dynamic = "force-dynamic";

export default async function ManageAssessmentPage() {
  if (!(await isFacilitatorAuthorized())) return <FacilitatorLogin/>;
  return <SessionManager demoMode={demoFacilitatorOpen()}/>;
}

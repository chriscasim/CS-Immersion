import { AssessmentLandingActions } from "../../components/assessment/AssessmentLandingActions";
import { supabaseConfigured } from "../../lib/assessment/repository";

export default function AssessmentLanding() {
  return <main className="assessment-landing assessment-grid-bg">
    <header className="assessment-brand"><span className="brand-mark"/>AEGIS / RAPID DIAGNOSTIC <b>01</b></header>
    <section className="landing-content">
      <span className="assessment-kicker">90-SECOND ASSET ENVIRONMENT CHECK</span>
      <h1>CYBER<br/><em>EXPOSURE PROFILE</em></h1>
      <p>How visible and protected is your organisation&apos;s asset environment?</p>
      <div className="assessment-summary"><span>14 RAPID RESPONSES</span><i/><span>7 ASSET CLASSES</span><i/><span>ANONYMOUS</span></div>
      <AssessmentLandingActions demoMode={!supabaseConfigured}/>
      <small>Approximately 90 seconds · No personal information collected</small>
    </section>
    <aside className="landing-instrument" aria-hidden="true"><div className="instrument-ring"><span>VISIBILITY</span><i/><b>COVERAGE</b></div><div className="instrument-readout">BENCHMARK<br/>RELATIVE</div></aside>
    <footer className="assessment-footer"><span>FIXED BENCHMARK AVERAGES</span><span>SELF-REPORTED · INDICATIVE</span></footer>
  </main>;
}

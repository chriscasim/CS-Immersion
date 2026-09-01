import { responseBands } from "../../lib/assessment/config";
import type { ResponseBand } from "../../lib/assessment/types";

export function ResponseBandSelector({ value, onChange, label }: { value: ResponseBand | null; onChange: (value: ResponseBand) => void; label: string }) {
  return <div className="band-grid" role="radiogroup" aria-label={label}>{responseBands.map((band) => <button type="button" role="radio" aria-checked={value === band.id} className={value === band.id ? "selected" : ""} onClick={() => onChange(band.id)} key={band.id}><span>{band.label}</span>{value === band.id && <b>✓</b>}</button>)}</div>;
}

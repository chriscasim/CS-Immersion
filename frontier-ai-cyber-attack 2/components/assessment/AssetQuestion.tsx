import { questionCopy } from "../../lib/assessment/config";
import type { AssetAnswer, Dimension, ResponseBand } from "../../lib/assessment/types";
import { ResponseBandSelector } from "./ResponseBandSelector";

export function AssetQuestion({ answer, onChange }: { answer: AssetAnswer; onChange: (dimension: Dimension, value: ResponseBand) => void }) {
  return <div className="question-stack">{(["visibility", "coverage"] as Dimension[]).map((dimension) => <section className="dimension-question" key={dimension}><div className="dimension-heading"><span>{questionCopy[dimension].label}</span><small>{questionCopy[dimension].hint}</small></div><p>{questionCopy[dimension].prompt}</p><ResponseBandSelector label={questionCopy[dimension].label} value={answer[dimension]} onChange={(value) => onChange(dimension, value)}/></section>)}</div>;
}

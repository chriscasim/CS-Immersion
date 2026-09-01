import { calculateCohort } from "./scoring";
import type { PersonaId, RoomAggregate, StoredResponse } from "./types";

export function aggregateRoom(responses: StoredResponse[]): RoomAggregate {
  const profile = calculateCohort(responses);
  const distribution = responses.reduce<Partial<Record<PersonaId, number>>>((counts, response) => {
    if (response.profile.persona) counts[response.profile.persona] = (counts[response.profile.persona] ?? 0) + 1;
    return counts;
  }, {});
  return { profile, distribution, responseCount: responses.length, profiledCount: responses.filter((response) => response.profile.persona).length, moreInformationCount: responses.filter((response) => !response.profile.persona).length };
}

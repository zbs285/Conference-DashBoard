import type { ConferenceRecord, ParsedConferenceCandidate } from "../conference-types";

export interface MergeResult { record: ConferenceRecord; changed: boolean; }

export function mergeTrustedCandidate(oldRecord: ConferenceRecord, candidate: ParsedConferenceCandidate, verifiedAt: string): MergeResult {
  const datesChanged = Boolean(
    candidate.overallStart && candidate.overallEnd &&
    (candidate.overallStart !== oldRecord.overallStart || candidate.overallEnd !== oldRecord.overallEnd),
  );
  const candidateEventsAreComplete = Boolean(
    candidate.overallStart && candidate.overallEnd &&
    candidate.events.length >= oldRecord.events.length &&
    candidate.events.every((event) => event.start && event.end && event.start >= candidate.overallStart! && event.end <= candidate.overallEnd!),
  );
  const next: ConferenceRecord = {
    ...oldRecord,
    overallStart: candidate.overallStart || oldRecord.overallStart,
    overallEnd: candidate.overallEnd || oldRecord.overallEnd,
    locations: oldRecord.locations.length ? oldRecord.locations : candidate.locations,
    events: oldRecord.events.length && !(datesChanged && candidateEventsAreComplete) ? oldRecord.events : candidate.events.length ? candidate.events : oldRecord.events,
    lastVerifiedAt: verifiedAt,
  };

  if (candidate.status === "postponed" || candidate.status === "cancelled") next.status = candidate.status;
  else if (oldRecord.status === "tba" || oldRecord.status === "tentative") {
    next.status = next.locations.length && next.events.some((event) => event.type === "main") ? "confirmed" : "partial";
  }
  if (next.overallStart && next.overallEnd && next.notes === "Requires official verification") next.notes = null;

  const comparable = (record: ConferenceRecord) => JSON.stringify({ ...record, lastVerifiedAt: null });
  return { record: next, changed: comparable(next) !== comparable(oldRecord) };
}

import {
  DialogueEvent,
  ResolvedDialogueOutcome,
  SceneEvent,
  ToneEvent,
  UnifiedScene,
} from "../types/unifiedScene";

export interface OrderedSceneEvent<TEvent extends SceneEvent = SceneEvent> {
  event: TEvent;
  order: number;
}

export interface RuntimeToneEvent extends OrderedSceneEvent<ToneEvent> {
  kind: "tone";
}

export interface RuntimeDialogueEvent extends OrderedSceneEvent<DialogueEvent> {
  kind: "dialogue";
  outcome: ResolvedDialogueOutcome;
}

export type RuntimeSceneEvent = RuntimeToneEvent | RuntimeDialogueEvent;

function assertUniqueEventIds(events: SceneEvent[]): void {
  const seen = new Set<string>();

  for (const event of events) {
    if (seen.has(event.id)) {
      throw new Error(`Duplicate scene event id "${event.id}" is not allowed.`);
    }

    seen.add(event.id);
  }
}

export function orderSceneEvents(scene: UnifiedScene): OrderedSceneEvent[] {
  assertUniqueEventIds(scene.events);

  return scene.events
    .map((event, originalIndex) => ({
      event,
      originalIndex,
    }))
    .sort((left, right) => {
      // Replay order is explicit and inspectable:
      // 1. lower startBeat first
      // 2. if tied, lexicographically smaller id first
      // 3. if still tied, preserve original array order
      if (left.event.startBeat !== right.event.startBeat) {
        return left.event.startBeat - right.event.startBeat;
      }

      if (left.event.id !== right.event.id) {
        return left.event.id.localeCompare(right.event.id);
      }

      return left.originalIndex - right.originalIndex;
    })
    .map(({ event }, order) => ({
      event,
      order,
    }));
}

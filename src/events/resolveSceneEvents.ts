import { resolveDialogueEvent } from "../dialogue/resolveDialogueEvent";
import { SceneEvent, UnifiedScene } from "../types/unifiedScene";
import {
  OrderedSceneEvent,
  RuntimeDialogueEvent,
  RuntimeSceneEvent,
  RuntimeToneEvent,
  orderSceneEvents,
} from "./runtimeEvents";

function resolveOrderedEvent(orderedEvent: OrderedSceneEvent<SceneEvent>): RuntimeSceneEvent {
  const { event, order } = orderedEvent;

  if (event.type === "tone") {
    const runtimeToneEvent: RuntimeToneEvent = {
      kind: "tone",
      event,
      order,
    };

    return runtimeToneEvent;
  }

  const runtimeDialogueEvent: RuntimeDialogueEvent = {
    kind: "dialogue",
    event,
    order,
    outcome: resolveDialogueEvent(event),
  };

  return runtimeDialogueEvent;
}

export function resolveSceneEvents(scene: UnifiedScene): RuntimeSceneEvent[] {
  return orderSceneEvents(scene).map(resolveOrderedEvent);
}

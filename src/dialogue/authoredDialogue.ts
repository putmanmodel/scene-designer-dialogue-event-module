import {
  DIALOGUE_EVENT_CONTRACT_VERSION,
  DialogueEvent,
  DialogueVariant,
} from "../types/unifiedScene";

interface CreateFixedDialogueEventInput {
  id: string;
  startBeat: number;
  scenarioKey: string;
  speaker: string;
  listener?: string;
  prompt?: string;
  selectedVariantId: string;
  variants: DialogueVariant[];
  lane?: string;
  notes?: string;
  tags?: string[];
}

export function createFixedDialogueEvent(
  input: CreateFixedDialogueEventInput,
): DialogueEvent {
  return {
    id: input.id,
    type: "dialogue",
    startBeat: input.startBeat,
    ...(input.lane !== undefined ? { lane: input.lane } : {}),
    ...(input.notes !== undefined ? { notes: input.notes } : {}),
    ...(input.tags !== undefined ? { tags: input.tags } : {}),
    dialogue: {
      contractVersion: DIALOGUE_EVENT_CONTRACT_VERSION,
      scenarioKey: input.scenarioKey,
      speaker: input.speaker,
      ...(input.listener !== undefined ? { listener: input.listener } : {}),
      ...(input.prompt !== undefined ? { prompt: input.prompt } : {}),
      selector: {
        strategy: "fixed",
        variantId: input.selectedVariantId,
      },
      variants: input.variants,
    },
  };
}

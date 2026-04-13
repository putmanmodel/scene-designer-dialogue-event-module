import { createFixedDialogueEvent } from "../dialogue/authoredDialogue";
import { DialogueVariant, UnifiedScene } from "../types/unifiedScene";

const softRefusalVariants: DialogueVariant[] = [
  {
    id: "gentle_decline",
    text: "I appreciate the offer, but I can't stay tonight. I should head back before it gets too late.",
    phrasingNotes: "Refuses while preserving warmth and minimizing rupture.",
    interpretation: {
      label: "soft_refusal",
      stance: "kind",
      intensity: 0.39,
      notes: "Speaker declines the request while signaling care and low hostility.",
    },
    stateDelta: [
      {
        op: "set",
        path: "dialogue.invitationOutcome",
        value: "declined_softly",
      },
      {
        op: "append",
        path: "social.signals",
        value: "gratitude_before_refusal",
      },
    ],
    cueOutputs: [
      {
        channel: "performance",
        cue: "small_regretful_smile",
      },
      {
        channel: "camera",
        cue: "hold_on_listener_reaction",
      },
    ],
  },
  {
    id: "brief_boundary",
    text: "No, I need some space tonight.",
    phrasingNotes: "Sharper alternative kept authored but not selected in v0.1.",
    interpretation: {
      label: "firm_refusal",
      stance: "guarded",
      intensity: 0.62,
      notes: "Speaker sets a clear boundary with less cushioning.",
    },
    stateDelta: [
      {
        op: "set",
        path: "dialogue.invitationOutcome",
        value: "declined_firmly",
      },
      {
        op: "increment",
        path: "relationship.distance",
        value: 1,
      },
    ],
    cueOutputs: [
      {
        channel: "performance",
        cue: "step_back_half_pace",
      },
      {
        channel: "audio",
        cue: "line_end_breath",
      },
    ],
  },
];

export const softRefusalScene: UnifiedScene = {
  schemaVersion: "scene-designer.unified-scene.v0_1",
  sceneId: "soft_refusal",
  title: "Soft Refusal",
  description: "Mixed tone and dialogue scene proving deterministic gentle refusal resolution.",
  timeline: {
    timeUnit: "beat",
    startBeat: 0,
  },
  playbackContext: {
    location: "apartment_doorway",
    sequence: "late_evening_departure",
  },
  events: [
    {
      id: "tone_invitation_warmth",
      type: "tone",
      startBeat: 0,
      lane: "tone",
      tone: {
        label: "warmth",
        intensity: 0.64,
        target: "shared_space",
        accumulationMode: "add",
      },
      notes: "Invitation has created a warm social baseline.",
    },
    createFixedDialogueEvent({
      id: "dialogue_soft_refusal_response",
      startBeat: 1,
      lane: "dialogue",
      scenarioKey: "soft_refusal",
      speaker: "guest",
      listener: "host",
      prompt: "Decline an invitation gently without escalating conflict.",
      selectedVariantId: "gentle_decline",
      variants: softRefusalVariants,
      notes: "v0.1 proof case for deterministic soft refusal.",
    }),
    {
      id: "tone_afterglow_thins",
      type: "tone",
      startBeat: 2,
      lane: "tone",
      tone: {
        label: "lingering_tenderness",
        intensity: 0.33,
        target: "host",
        accumulationMode: "max",
      },
      notes: "Refusal lands softly rather than collapsing the mood.",
    },
  ],
};

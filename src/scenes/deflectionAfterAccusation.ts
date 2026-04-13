import { createFixedDialogueEvent } from "../dialogue/authoredDialogue";
import { DialogueVariant, UnifiedScene } from "../types/unifiedScene";

const deflectionVariants: DialogueVariant[] = [
  {
    id: "deflect_to_logistics",
    text: "This is not the moment for blame. We need to keep the checkpoint moving.",
    phrasingNotes: "Redirects from accusation to operational urgency.",
    interpretation: {
      label: "deflection",
      stance: "guarded",
      intensity: 0.77,
      notes: "Speaker avoids admission and reframes toward immediate logistics.",
    },
    stateDelta: [
      {
        op: "set",
        path: "dialogue.accusationResponse",
        value: "deflected",
      },
      {
        op: "increment",
        path: "relationship.tension",
        value: 1,
      },
    ],
    cueOutputs: [
      {
        channel: "performance",
        cue: "avoid_eye_contact",
      },
      {
        channel: "staging",
        cue: "resume_checkpoint_motion",
      },
    ],
  },
  {
    id: "cold_denial",
    text: "You are mistaken. I did exactly what the protocol required.",
    phrasingNotes: "More confrontational authored alternative retained for inspection.",
    interpretation: {
      label: "denial",
      stance: "defensive",
      intensity: 0.84,
      notes: "Speaker rejects the accusation directly and appeals to procedure.",
    },
    stateDelta: [
      {
        op: "set",
        path: "dialogue.accusationResponse",
        value: "denied",
      },
      {
        op: "increment",
        path: "relationship.tension",
        value: 2,
      },
    ],
    cueOutputs: [
      {
        channel: "performance",
        cue: "hold_hard_stare",
      },
      {
        channel: "audio",
        cue: "silence_after_denial",
      },
    ],
  },
];

export const deflectionAfterAccusationScene: UnifiedScene = {
  schemaVersion: "scene-designer.unified-scene.v0_1",
  sceneId: "deflection_after_accusation",
  title: "Deflection After Accusation",
  description: "Mixed tone and dialogue scene proving deterministic deflection resolution.",
  timeline: {
    timeUnit: "beat",
    startBeat: 0,
  },
  playbackContext: {
    location: "checkpoint_corridor",
    sequence: "post_accusation",
  },
  events: [
    {
      id: "tone_pressure_rises",
      type: "tone",
      startBeat: 0,
      lane: "tone",
      tone: {
        label: "pressure",
        intensity: 0.72,
        target: "shared_space",
        accumulationMode: "add",
      },
      notes: "Accusation has already landed before the line is spoken.",
    },
    createFixedDialogueEvent({
      id: "dialogue_deflection_response",
      startBeat: 1,
      lane: "dialogue",
      scenarioKey: "deflection_after_accusation",
      speaker: "marshal",
      listener: "witness",
      prompt: "Respond to a direct accusation without conceding fault.",
      selectedVariantId: "deflect_to_logistics",
      variants: deflectionVariants,
      notes: "v0.1 proof case for deterministic deflection.",
    }),
    {
      id: "tone_control_reasserted",
      type: "tone",
      startBeat: 2,
      lane: "tone",
      tone: {
        label: "control",
        intensity: 0.58,
        target: "marshal",
        accumulationMode: "replace",
      },
      notes: "After the line, the marshal tries to re-stabilize the scene.",
    },
  ],
};

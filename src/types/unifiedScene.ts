export const UNIFIED_SCENE_SCHEMA_VERSION = "scene-designer.unified-scene.v0_1" as const;
export const DIALOGUE_EVENT_CONTRACT_VERSION = "dialogue-event.v0_1" as const;

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export interface UnifiedScene {
  schemaVersion: typeof UNIFIED_SCENE_SCHEMA_VERSION;
  sceneId: string;
  title: string;
  description?: string;
  timeline: Timeline;
  playbackContext?: Record<string, JsonValue>;
  events: SceneEvent[];
}

export interface Timeline {
  timeUnit: "beat";
  startBeat?: number;
}

export type SceneEvent = ToneEvent | DialogueEvent;

export interface EventBase {
  id: string;
  type: SceneEventType;
  startBeat: number;
  durationBeats?: number;
  lane?: string;
  notes?: string;
  tags?: string[];
}

export type SceneEventType = "tone" | "dialogue";

export interface ToneEvent extends EventBase {
  type: "tone";
  tone: TonePayload;
}

export interface TonePayload {
  label: string;
  intensity: number;
  target?: string;
  accumulationMode?: "add" | "replace" | "max";
}

export interface DialogueEvent extends EventBase {
  type: "dialogue";
  dialogue: DialoguePayload;
}

export interface DialoguePayload {
  contractVersion: typeof DIALOGUE_EVENT_CONTRACT_VERSION;
  scenarioKey: string;
  speaker: string;
  listener?: string;
  prompt?: string;
  selector: DialogueSelector;
  variants: DialogueVariant[];
  resolved?: ResolvedDialogueOutcome;
}

export interface DialogueSelector {
  strategy: "fixed";
  variantId: string;
}

export interface DialogueVariant {
  id: string;
  text: string;
  phrasingNotes?: string;
  interpretation: Interpretation;
  stateDelta: StateDeltaOperation[];
  cueOutputs: CueOutput[];
}

export interface ResolvedDialogueOutcome {
  selectedVariant: string;
  resolvedText: string;
  interpretation: Interpretation;
  stateDelta: StateDeltaOperation[];
  cueOutputs: CueOutput[];
}

export interface Interpretation {
  label: string;
  stance: string;
  intensity: number;
  notes: string;
}

export interface StateDeltaOperation {
  op: "set" | "increment" | "append";
  path: string;
  value: JsonValue;
}

export interface CueOutput {
  channel: string;
  cue: string;
  value?: JsonValue;
}

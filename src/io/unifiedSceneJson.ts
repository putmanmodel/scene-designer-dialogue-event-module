import { UnifiedScene } from "../types/unifiedScene";
import { assertValidUnifiedScene } from "./validateUnifiedScene";

export function exportSceneToJson(scene: UnifiedScene): string {
  assertValidUnifiedScene(scene);
  return JSON.stringify(scene, null, 2);
}

export function importSceneFromJson(json: string): UnifiedScene {
  let parsed: unknown;

  try {
    parsed = JSON.parse(json) as unknown;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown JSON parse error.";
    throw new Error(`Unified scene import failed: invalid JSON. ${message}`);
  }

  assertValidUnifiedScene(parsed);
  return parsed;
}

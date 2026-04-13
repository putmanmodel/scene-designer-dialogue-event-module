import {
  DIALOGUE_EVENT_CONTRACT_VERSION,
  UNIFIED_SCENE_SCHEMA_VERSION,
  UnifiedScene,
} from "../types/unifiedScene";

type ValidationIssue = {
  path: string;
  message: string;
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function pushIssue(issues: ValidationIssue[], path: string, message: string): void {
  issues.push({ path, message });
}

function assertKeys(
  value: Record<string, unknown>,
  allowedKeys: string[],
  path: string,
  issues: ValidationIssue[],
): void {
  const allowed = new Set(allowedKeys);

  for (const key of Object.keys(value)) {
    if (!allowed.has(key)) {
      pushIssue(issues, `${path}.${key}`, "Unexpected property.");
    }
  }
}

function validateString(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
  allowEmpty = false,
): value is string {
  if (typeof value !== "string") {
    pushIssue(issues, path, "Expected string.");
    return false;
  }

  if (!allowEmpty && value.length === 0) {
    pushIssue(issues, path, "Expected non-empty string.");
    return false;
  }

  return true;
}

function validateNumber(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
  minimum?: number,
  maximum?: number,
): value is number {
  if (typeof value !== "number" || Number.isNaN(value)) {
    pushIssue(issues, path, "Expected number.");
    return false;
  }

  if (minimum !== undefined && value < minimum) {
    pushIssue(issues, path, `Expected number >= ${minimum}.`);
  }

  if (maximum !== undefined && value > maximum) {
    pushIssue(issues, path, `Expected number <= ${maximum}.`);
  }

  return true;
}

function validateInteger(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
  minimum?: number,
): value is number {
  if (!validateNumber(value, path, issues, minimum)) {
    return false;
  }

  if (!Number.isInteger(value)) {
    pushIssue(issues, path, "Expected integer.");
    return false;
  }

  return true;
}

function validateJsonValue(value: unknown, path: string, issues: ValidationIssue[]): void {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) => validateJsonValue(item, `${path}[${index}]`, issues));
    return;
  }

  if (isPlainObject(value)) {
    for (const [key, child] of Object.entries(value)) {
      validateJsonValue(child, `${path}.${key}`, issues);
    }
    return;
  }

  pushIssue(issues, path, "Expected JSON-compatible value.");
}

function validateInterpretation(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): void {
  if (!isPlainObject(value)) {
    pushIssue(issues, path, "Expected interpretation object.");
    return;
  }

  assertKeys(value, ["label", "stance", "intensity", "notes"], path, issues);
  validateString(value.label, `${path}.label`, issues);
  validateString(value.stance, `${path}.stance`, issues);
  validateNumber(value.intensity, `${path}.intensity`, issues, 0, 1);
  validateString(value.notes, `${path}.notes`, issues, true);
}

function validateStateDelta(value: unknown, path: string, issues: ValidationIssue[]): void {
  if (!Array.isArray(value)) {
    pushIssue(issues, path, "Expected stateDelta array.");
    return;
  }

  value.forEach((entry, index) => {
    const entryPath = `${path}[${index}]`;
    if (!isPlainObject(entry)) {
      pushIssue(issues, entryPath, "Expected state delta operation object.");
      return;
    }

    assertKeys(entry, ["op", "path", "value"], entryPath, issues);
    if (validateString(entry.op, `${entryPath}.op`, issues)) {
      if (!["set", "increment", "append"].includes(entry.op)) {
        pushIssue(issues, `${entryPath}.op`, 'Expected one of "set", "increment", or "append".');
      }
    }
    validateString(entry.path, `${entryPath}.path`, issues);
    validateJsonValue(entry.value, `${entryPath}.value`, issues);
  });
}

function validateCueOutputs(value: unknown, path: string, issues: ValidationIssue[]): void {
  if (!Array.isArray(value)) {
    pushIssue(issues, path, "Expected cueOutputs array.");
    return;
  }

  value.forEach((entry, index) => {
    const entryPath = `${path}[${index}]`;
    if (!isPlainObject(entry)) {
      pushIssue(issues, entryPath, "Expected cue output object.");
      return;
    }

    assertKeys(entry, ["channel", "cue", "value"], entryPath, issues);
    validateString(entry.channel, `${entryPath}.channel`, issues);
    validateString(entry.cue, `${entryPath}.cue`, issues);
    if ("value" in entry) {
      validateJsonValue(entry.value, `${entryPath}.value`, issues);
    }
  });
}

function validateDialogueVariant(value: unknown, path: string, issues: ValidationIssue[]): void {
  if (!isPlainObject(value)) {
    pushIssue(issues, path, "Expected dialogue variant object.");
    return;
  }

  assertKeys(
    value,
    ["id", "text", "phrasingNotes", "interpretation", "stateDelta", "cueOutputs"],
    path,
    issues,
  );
  validateString(value.id, `${path}.id`, issues);
  validateString(value.text, `${path}.text`, issues);
  if ("phrasingNotes" in value) {
    validateString(value.phrasingNotes, `${path}.phrasingNotes`, issues, true);
  }
  validateInterpretation(value.interpretation, `${path}.interpretation`, issues);
  validateStateDelta(value.stateDelta, `${path}.stateDelta`, issues);
  validateCueOutputs(value.cueOutputs, `${path}.cueOutputs`, issues);
}

function validateResolvedDialogueOutcome(
  value: unknown,
  path: string,
  issues: ValidationIssue[],
): void {
  if (!isPlainObject(value)) {
    pushIssue(issues, path, "Expected resolved dialogue outcome object.");
    return;
  }

  assertKeys(
    value,
    ["selectedVariant", "resolvedText", "interpretation", "stateDelta", "cueOutputs"],
    path,
    issues,
  );
  validateString(value.selectedVariant, `${path}.selectedVariant`, issues);
  validateString(value.resolvedText, `${path}.resolvedText`, issues);
  validateInterpretation(value.interpretation, `${path}.interpretation`, issues);
  validateStateDelta(value.stateDelta, `${path}.stateDelta`, issues);
  validateCueOutputs(value.cueOutputs, `${path}.cueOutputs`, issues);
}

function validateToneEvent(value: Record<string, unknown>, path: string, issues: ValidationIssue[]): void {
  assertKeys(
    value,
    ["id", "type", "startBeat", "durationBeats", "lane", "notes", "tags", "tone"],
    path,
    issues,
  );
  validateString(value.id, `${path}.id`, issues);
  validateString(value.type, `${path}.type`, issues);
  validateInteger(value.startBeat, `${path}.startBeat`, issues, 0);
  if ("durationBeats" in value) {
    validateInteger(value.durationBeats, `${path}.durationBeats`, issues, 0);
  }
  if ("lane" in value) {
    validateString(value.lane, `${path}.lane`, issues, true);
  }
  if ("notes" in value) {
    validateString(value.notes, `${path}.notes`, issues, true);
  }
  if ("tags" in value) {
    if (!Array.isArray(value.tags)) {
      pushIssue(issues, `${path}.tags`, "Expected tags array.");
    } else {
      value.tags.forEach((tag, index) => validateString(tag, `${path}.tags[${index}]`, issues));
    }
  }

  if (!isPlainObject(value.tone)) {
    pushIssue(issues, `${path}.tone`, "Expected tone payload object.");
    return;
  }

  assertKeys(value.tone, ["label", "intensity", "target", "accumulationMode"], `${path}.tone`, issues);
  validateString(value.tone.label, `${path}.tone.label`, issues);
  validateNumber(value.tone.intensity, `${path}.tone.intensity`, issues, 0, 1);
  if ("target" in value.tone) {
    validateString(value.tone.target, `${path}.tone.target`, issues, true);
  }
  if ("accumulationMode" in value.tone) {
    if (validateString(value.tone.accumulationMode, `${path}.tone.accumulationMode`, issues)) {
      if (!["add", "replace", "max"].includes(value.tone.accumulationMode)) {
        pushIssue(
          issues,
          `${path}.tone.accumulationMode`,
          'Expected one of "add", "replace", or "max".',
        );
      }
    }
  }
}

function validateDialogueEvent(
  value: Record<string, unknown>,
  path: string,
  issues: ValidationIssue[],
): void {
  assertKeys(
    value,
    ["id", "type", "startBeat", "durationBeats", "lane", "notes", "tags", "dialogue"],
    path,
    issues,
  );
  validateString(value.id, `${path}.id`, issues);
  validateString(value.type, `${path}.type`, issues);
  validateInteger(value.startBeat, `${path}.startBeat`, issues, 0);
  if ("durationBeats" in value) {
    validateInteger(value.durationBeats, `${path}.durationBeats`, issues, 0);
  }
  if ("lane" in value) {
    validateString(value.lane, `${path}.lane`, issues, true);
  }
  if ("notes" in value) {
    validateString(value.notes, `${path}.notes`, issues, true);
  }
  if ("tags" in value) {
    if (!Array.isArray(value.tags)) {
      pushIssue(issues, `${path}.tags`, "Expected tags array.");
    } else {
      value.tags.forEach((tag, index) => validateString(tag, `${path}.tags[${index}]`, issues));
    }
  }

  if (!isPlainObject(value.dialogue)) {
    pushIssue(issues, `${path}.dialogue`, "Expected dialogue payload object.");
    return;
  }

  assertKeys(
    value.dialogue,
    [
      "contractVersion",
      "scenarioKey",
      "speaker",
      "listener",
      "prompt",
      "selector",
      "variants",
      "resolved",
    ],
    `${path}.dialogue`,
    issues,
  );
  if (validateString(value.dialogue.contractVersion, `${path}.dialogue.contractVersion`, issues)) {
    if (value.dialogue.contractVersion !== DIALOGUE_EVENT_CONTRACT_VERSION) {
      pushIssue(
        issues,
        `${path}.dialogue.contractVersion`,
        `Expected "${DIALOGUE_EVENT_CONTRACT_VERSION}".`,
      );
    }
  }
  validateString(value.dialogue.scenarioKey, `${path}.dialogue.scenarioKey`, issues);
  validateString(value.dialogue.speaker, `${path}.dialogue.speaker`, issues);
  if ("listener" in value.dialogue) {
    validateString(value.dialogue.listener, `${path}.dialogue.listener`, issues);
  }
  if ("prompt" in value.dialogue) {
    validateString(value.dialogue.prompt, `${path}.dialogue.prompt`, issues, true);
  }

  if (!isPlainObject(value.dialogue.selector)) {
    pushIssue(issues, `${path}.dialogue.selector`, "Expected dialogue selector object.");
  } else {
    assertKeys(value.dialogue.selector, ["strategy", "variantId"], `${path}.dialogue.selector`, issues);
    if (
      validateString(value.dialogue.selector.strategy, `${path}.dialogue.selector.strategy`, issues) &&
      value.dialogue.selector.strategy !== "fixed"
    ) {
      pushIssue(issues, `${path}.dialogue.selector.strategy`, 'Expected "fixed".');
    }
    validateString(value.dialogue.selector.variantId, `${path}.dialogue.selector.variantId`, issues);
  }

  if (!Array.isArray(value.dialogue.variants)) {
    pushIssue(issues, `${path}.dialogue.variants`, "Expected dialogue variants array.");
  } else {
    if (value.dialogue.variants.length === 0) {
      pushIssue(issues, `${path}.dialogue.variants`, "Expected at least one dialogue variant.");
    }
    value.dialogue.variants.forEach((variant, index) =>
      validateDialogueVariant(variant, `${path}.dialogue.variants[${index}]`, issues),
    );
  }

  if ("resolved" in value.dialogue) {
    validateResolvedDialogueOutcome(value.dialogue.resolved, `${path}.dialogue.resolved`, issues);
  }
}

function validateEvent(value: unknown, path: string, issues: ValidationIssue[]): void {
  if (!isPlainObject(value)) {
    pushIssue(issues, path, "Expected event object.");
    return;
  }

  if (!validateString(value.type, `${path}.type`, issues)) {
    return;
  }

  if (value.type === "tone") {
    validateToneEvent(value, path, issues);
    return;
  }

  if (value.type === "dialogue") {
    validateDialogueEvent(value, path, issues);
    return;
  }

  pushIssue(issues, `${path}.type`, 'Expected "tone" or "dialogue".');
}

export function validateUnifiedScene(input: unknown): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!isPlainObject(input)) {
    return [{ path: "$", message: "Expected root object." }];
  }

  assertKeys(
    input,
    ["schemaVersion", "sceneId", "title", "description", "timeline", "playbackContext", "events"],
    "$",
    issues,
  );

  if (validateString(input.schemaVersion, "$.schemaVersion", issues)) {
    if (input.schemaVersion !== UNIFIED_SCENE_SCHEMA_VERSION) {
      pushIssue(issues, "$.schemaVersion", `Expected "${UNIFIED_SCENE_SCHEMA_VERSION}".`);
    }
  }
  validateString(input.sceneId, "$.sceneId", issues);
  validateString(input.title, "$.title", issues);
  if ("description" in input) {
    validateString(input.description, "$.description", issues, true);
  }

  if (!isPlainObject(input.timeline)) {
    pushIssue(issues, "$.timeline", "Expected timeline object.");
  } else {
    assertKeys(input.timeline, ["timeUnit", "startBeat"], "$.timeline", issues);
    if (validateString(input.timeline.timeUnit, "$.timeline.timeUnit", issues)) {
      if (input.timeline.timeUnit !== "beat") {
        pushIssue(issues, "$.timeline.timeUnit", 'Expected "beat".');
      }
    }
    if ("startBeat" in input.timeline) {
      validateInteger(input.timeline.startBeat, "$.timeline.startBeat", issues);
    }
  }

  if ("playbackContext" in input) {
    if (!isPlainObject(input.playbackContext)) {
      pushIssue(issues, "$.playbackContext", "Expected playbackContext object.");
    } else {
      for (const [key, value] of Object.entries(input.playbackContext)) {
        validateJsonValue(value, `$.playbackContext.${key}`, issues);
      }
    }
  }

  if (!Array.isArray(input.events)) {
    pushIssue(issues, "$.events", "Expected events array.");
  } else {
    input.events.forEach((event, index) => validateEvent(event, `$.events[${index}]`, issues));
  }

  return issues;
}

export function assertValidUnifiedScene(input: unknown): asserts input is UnifiedScene {
  const issues = validateUnifiedScene(input);

  if (issues.length === 0) {
    return;
  }

  const formatted = issues.map((issue) => `${issue.path}: ${issue.message}`).join("\n");
  throw new Error(`Unified scene validation failed:\n${formatted}`);
}

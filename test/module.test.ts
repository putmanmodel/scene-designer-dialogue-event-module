import test from "node:test";
import assert from "node:assert/strict";

import { resolveDialogueEvent } from "../src/dialogue/resolveDialogueEvent";
import { orderSceneEvents } from "../src/events/runtimeEvents";
import { exportSceneToJson, importSceneFromJson } from "../src/io/unifiedSceneJson";
import { deflectionAfterAccusationScene } from "../src/scenes/deflectionAfterAccusation";
import { softRefusalScene } from "../src/scenes/softRefusal";
import { UnifiedScene } from "../src/types/unifiedScene";

test("valid scene import/export roundtrip preserves scene data", () => {
  const json = exportSceneToJson(deflectionAfterAccusationScene);
  const importedScene = importSceneFromJson(json);

  assert.deepStrictEqual(importedScene, deflectionAfterAccusationScene);
});

test("invalid scene rejection includes readable validation errors", () => {
  const invalidScene = {
    schemaVersion: "scene-designer.unified-scene.v0_1",
    sceneId: "broken_scene",
    title: "Broken Scene",
    timeline: {
      timeUnit: "beat",
      startBeat: 0,
    },
    events: [
      {
        id: "broken_dialogue",
        type: "dialogue",
        startBeat: 0,
        dialogue: {
          contractVersion: "dialogue-event.v0_1",
          scenarioKey: "broken_scene",
          speaker: "speaker",
          selector: {
            strategy: "fixed",
            variantId: "missing_variant"
          },
          variants: []
        }
      }
    ]
  };

  assert.throws(
    () => importSceneFromJson(JSON.stringify(invalidScene)),
    (error: unknown) => {
      assert.ok(error instanceof Error);
      assert.match(error.message, /Unified scene validation failed/);
      assert.match(error.message, /\$\.events\[0\]\.dialogue\.variants/);
      return true;
    },
  );
});

test("deterministic dialogue resolution returns the selected authored variant", () => {
  const dialogueEvent = deflectionAfterAccusationScene.events.find(
    (event) => event.type === "dialogue",
  );

  assert.ok(dialogueEvent);

  const outcome = resolveDialogueEvent(dialogueEvent);

  assert.equal(outcome.selectedVariant, "deflect_to_logistics");
  assert.equal(
    outcome.resolvedText,
    "This is not the moment for blame. We need to keep the checkpoint moving.",
  );
  assert.deepStrictEqual(outcome.stateDelta, [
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
  ]);
});

test("duplicate event ids are rejected during ordering", () => {
  const duplicateIdScene: UnifiedScene = {
    ...softRefusalScene,
    events: [
      softRefusalScene.events[0],
      {
        ...softRefusalScene.events[1],
        id: softRefusalScene.events[0].id,
      },
    ],
  };

  assert.throws(
    () => orderSceneEvents(duplicateIdScene),
    /Duplicate scene event id "tone_invitation_warmth" is not allowed/,
  );
});

test("event ordering sorts by beat then id", () => {
  const orderedScene: UnifiedScene = {
    ...softRefusalScene,
    events: [
      {
        ...softRefusalScene.events[2],
        id: "tone_z_last",
        startBeat: 1,
      },
      {
        ...softRefusalScene.events[0],
        id: "tone_b_middle",
        startBeat: 1,
      },
      {
        ...softRefusalScene.events[1],
        id: "dialogue_a_first",
        startBeat: 1,
      },
    ],
  };

  const orderedEvents = orderSceneEvents(orderedScene);

  assert.deepStrictEqual(
    orderedEvents.map((entry) => entry.event.id),
    ["dialogue_a_first", "tone_b_middle", "tone_z_last"],
  );
  assert.deepStrictEqual(
    orderedEvents.map((entry) => entry.order),
    [0, 1, 2],
  );
});

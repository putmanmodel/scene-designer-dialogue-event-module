import { resolveSceneEvents } from "../events/resolveSceneEvents";
import { AUTHORED_SCENES } from "../scenes";
import { UnifiedScene } from "../types/unifiedScene";

function formatStateDeltas(
  stateDelta: { op: string; path: string; value: unknown }[],
): string {
  return stateDelta.map((entry) => `${entry.op} ${entry.path} = ${JSON.stringify(entry.value)}`).join("; ");
}

function formatCueOutputs(cueOutputs: { channel: string; cue: string; value?: unknown }[]): string {
  return cueOutputs
    .map((entry) =>
      entry.value === undefined
        ? `${entry.channel}:${entry.cue}`
        : `${entry.channel}:${entry.cue}=${JSON.stringify(entry.value)}`,
    )
    .join("; ");
}

function renderSceneSummary(scene: UnifiedScene): string {
  const resolvedEvents = resolveSceneEvents(scene);
  const lines: string[] = [];

  lines.push(`${scene.sceneId} | ${scene.title}`);
  lines.push(`events=${resolvedEvents.length}`);

  for (const resolvedEvent of resolvedEvents) {
    if (resolvedEvent.kind === "tone") {
      lines.push(
        `[${resolvedEvent.order}] tone @ beat ${resolvedEvent.event.startBeat} -> ${resolvedEvent.event.tone.label} (${resolvedEvent.event.tone.intensity})`,
      );
      continue;
    }

    lines.push(
      `[${resolvedEvent.order}] dialogue @ beat ${resolvedEvent.event.startBeat} -> ${resolvedEvent.outcome.selectedVariant}`,
    );
    lines.push(`  text: ${resolvedEvent.outcome.resolvedText}`);
    lines.push(
      `  interpretation: ${resolvedEvent.outcome.interpretation.label} / ${resolvedEvent.outcome.interpretation.stance} / ${resolvedEvent.outcome.interpretation.intensity}`,
    );
    lines.push(`  stateDelta: ${formatStateDeltas(resolvedEvent.outcome.stateDelta)}`);
    lines.push(`  cueOutputs: ${formatCueOutputs(resolvedEvent.outcome.cueOutputs)}`);
  }

  return lines.join("\n");
}

function padLines(lines: string[], width: number): string[] {
  return lines.map((line) => line.padEnd(width, " "));
}

export function renderSceneComparison(scenes: UnifiedScene[]): string {
  if (scenes.length !== 2) {
    throw new Error(`Scene comparison expects exactly 2 scenes, received ${scenes.length}.`);
  }

  const [left, right] = scenes.map((scene) => renderSceneSummary(scene).split("\n"));
  const leftWidth = Math.max(...left.map((line) => line.length)) + 4;
  const paddedLeft = padLines(left, leftWidth);
  const lineCount = Math.max(paddedLeft.length, right.length);
  const rows: string[] = [];

  for (let index = 0; index < lineCount; index += 1) {
    rows.push(`${paddedLeft[index] ?? "".padEnd(leftWidth, " ")}${right[index] ?? ""}`);
  }

  return rows.join("\n");
}

export function renderAuthoredSceneComparison(): string {
  return renderSceneComparison(AUTHORED_SCENES);
}

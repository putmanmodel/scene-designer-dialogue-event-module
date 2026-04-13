import {
  DIALOGUE_EVENT_CONTRACT_VERSION,
  DialogueEvent,
  DialogueVariant,
  ResolvedDialogueOutcome,
} from "../types/unifiedScene";

function cloneVariantOutcome(variant: DialogueVariant): ResolvedDialogueOutcome {
  return {
    selectedVariant: variant.id,
    resolvedText: variant.text,
    interpretation: { ...variant.interpretation },
    stateDelta: variant.stateDelta.map((operation) => ({
      ...operation,
    })),
    cueOutputs: variant.cueOutputs.map((cue) => ({
      ...cue,
    })),
  };
}

export function resolveDialogueEvent(event: DialogueEvent): ResolvedDialogueOutcome {
  if (event.dialogue.contractVersion !== DIALOGUE_EVENT_CONTRACT_VERSION) {
    throw new Error(
      `Dialogue event "${event.id}" uses unsupported contract version "${event.dialogue.contractVersion}".`,
    );
  }

  if (event.dialogue.selector.strategy !== "fixed") {
    throw new Error(
      `Dialogue event "${event.id}" uses unsupported selector strategy "${event.dialogue.selector.strategy}".`,
    );
  }

  const selectedVariant = event.dialogue.variants.find(
    (variant) => variant.id === event.dialogue.selector.variantId,
  );

  if (!selectedVariant) {
    throw new Error(
      `Dialogue event "${event.id}" references missing variant "${event.dialogue.selector.variantId}".`,
    );
  }

  return cloneVariantOutcome(selectedVariant);
}

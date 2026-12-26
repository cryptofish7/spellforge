import type { ScopedProjectRef } from "@t3tools/contracts";
import type { AnyRouter } from "@tanstack/react-router";

import { useComposerDraftStore } from "../composerDraftStore";
import type { NewThreadHandler } from "../hooks/useHandleNewThread";
import type { Spell } from "./spells";

export type CastResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly title: string; readonly description: string };

const COMPOSER_READY_TIMEOUT_MS = 10_000;
const SEND_TIMEOUT_MS = 15_000;

/** Letters and digits only: the rich text editor draws list markers and quotes its own way. */
function fingerprint(text: string): string {
  return text.replace(/[^\p{L}\p{N}]/gu, "");
}

async function waitUntil(check: () => boolean, timeoutMs: number): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (!check()) {
    if (Date.now() > deadline) return false;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  return true;
}

/**
 * The composer's form, once it shows this spell and can send. The text check matters: for a
 * moment after navigating, the form on screen can still belong to the previous thread.
 */
function findReadyComposer(spell: Spell): HTMLFormElement | null {
  const form = document.querySelector<HTMLFormElement>('form[data-chat-composer-form="true"]');
  const shown = form?.querySelector('[data-testid="composer-editor"]')?.textContent ?? "";
  const start = fingerprint(spell.prompt).slice(0, 60);
  if (!form || !fingerprint(shown).startsWith(start)) return null;
  const send = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  return send && !send.disabled ? form : null;
}

/** Opens a new thread holding the spell's prompt and, when `send` is set, sends it. */
export async function castSpell(input: {
  readonly spell: Spell;
  readonly projectRef: ScopedProjectRef;
  readonly send: boolean;
  readonly router: AnyRouter;
  readonly handleNewThread: NewThreadHandler;
}): Promise<CastResult> {
  const { spell, projectRef, send, router, handleNewThread } = input;
  const opened = await handleNewThread(projectRef, { prompt: spell.prompt }).catch(() => null);
  if (opened === null) {
    return {
      ok: false,
      title: `${spell.name} fizzled`,
      description: "Could not open a new thread. Nothing was sent.",
    };
  }
  const drafts = () => useComposerDraftStore.getState();
  const holdsSpell = () => drafts().getComposerDraft(opened.draftId)?.prompt === spell.prompt;
  if (!holdsSpell()) {
    return {
      ok: false,
      title: `${spell.name} fizzled`,
      description: "The draft already had your text in it, so nothing was sent.",
    };
  }
  if (!send) return { ok: true };

  const onDraft = () => router.state.location.pathname === `/draft/${opened.draftId}`;
  await waitUntil(
    () => !onDraft() || !holdsSpell() || findReadyComposer(spell) !== null,
    COMPOSER_READY_TIMEOUT_MS,
  );
  const form = onDraft() && holdsSpell() ? findReadyComposer(spell) : null;
  if (form === null) {
    return {
      ok: false,
      title: `${spell.name} was not sent`,
      description: "The prompt is waiting in the new thread's draft. Check it and press send.",
    };
  }
  // Once only. A retry could start the same work twice.
  form.requestSubmit();
  const sent = await waitUntil(() => !holdsSpell(), SEND_TIMEOUT_MS);
  return sent
    ? { ok: true }
    : {
        ok: false,
        title: `${spell.name} may not have been sent`,
        description: "Check the new thread before you cast it again.",
      };
}

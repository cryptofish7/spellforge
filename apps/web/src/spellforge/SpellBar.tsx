import { scopedProjectKey, scopeProjectRef } from "@t3tools/client-runtime/environment";
import type { ScopedProjectRef } from "@t3tools/contracts";
import { useRouter } from "@tanstack/react-router";
import { BookOpenIcon } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from "../components/ui/dialog";
import { stackedThreadToast, toastManager } from "../components/ui/toast";
import { Tooltip, TooltipPopup, TooltipTrigger } from "../components/ui/tooltip";
import { useHandleNewThread } from "../hooks/useHandleNewThread";
import { isTerminalFocused } from "../lib/terminalFocus";
import { isMacPlatform } from "../lib/utils";
import { useProjects } from "../state/entities";
import { useEnvironments } from "../state/environments";
import { castSpell } from "./castSpell";
import endcap from "./art/endcap.webp";
import { SPELLS, type Spell } from "./spells";
import "./spellforge.css";

/** Long enough to stop a misclick, since most spells start a lot of work. */
const CAST_TIME_MS = 1_500;
const FOLLOW_THREAD = "follow";

const isMac = isMacPlatform(navigator.platform);
// Cmd+digit and Ctrl+digit already jump between threads on Mac and on other platforms.
const hotkeyPrefix = isMac ? "⌃" : "Alt+";
const SLOT_KEYS = [
  ...["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map((label) => ({
    label,
    code: `Digit${label}`,
  })),
  { label: "-", code: "Minus" },
  { label: "=", code: "Equal" },
];

type Cast = {
  readonly spell: Spell;
  readonly projectRef: ScopedProjectRef;
  readonly targetName: string;
  readonly phase: "casting" | "sending";
};

function SpellIcon({ spell }: { readonly spell: Spell }) {
  return (
    <span className="sf-icon">
      <img src={spell.icon} alt="" draggable={false} />
    </span>
  );
}

function Spellbook(props: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly targetName: string | null;
  readonly busy: boolean;
  readonly onUse: (spell: Spell, send: boolean) => void;
}) {
  const [selectedId, setSelectedId] = useState(SPELLS[0]?.id);
  const selected = SPELLS.find((spell) => spell.id === selectedId) ?? SPELLS[0];
  if (!selected) return null;
  const use = (send: boolean) => {
    props.onOpenChange(false);
    props.onUse(selected, send);
  };
  const disabled = props.busy || props.targetName === null;
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogPopup className="sf-book max-w-4xl">
        <DialogHeader>
          <DialogTitle>Spellbook</DialogTitle>
          <DialogDescription>
            Each spell is a prompt sent in a new thread
            {props.targetName === null ? "." : ` in ${props.targetName}.`}
          </DialogDescription>
        </DialogHeader>
        <DialogPanel>
          <div className="sf-book-pages">
            <ul className="sf-book-list">
              {SPELLS.map((spell) => (
                <li key={spell.id}>
                  <button
                    type="button"
                    aria-pressed={spell.id === selected.id}
                    onClick={() => setSelectedId(spell.id)}
                  >
                    <SpellIcon spell={spell} />
                    <span>{spell.name}</span>
                  </button>
                </li>
              ))}
            </ul>
            <article className="sf-page">
              <h3>{selected.name}</h3>
              <p>{selected.summary}</p>
              <p className="sf-page-effect">{selected.effect}</p>
              <pre>{selected.prompt}</pre>
              <div className="sf-page-actions">
                <button
                  type="button"
                  className="sf-button"
                  disabled={disabled}
                  onClick={() => use(true)}
                >
                  Cast
                </button>
                <button
                  type="button"
                  className="sf-button"
                  disabled={disabled}
                  onClick={() => use(false)}
                >
                  Edit before sending
                </button>
              </div>
            </article>
          </div>
        </DialogPanel>
      </DialogPopup>
    </Dialog>
  );
}

export function SpellBar() {
  const router = useRouter();
  const projects = useProjects();
  const { environments } = useEnvironments();
  const { activeThread, activeDraftThread, defaultProjectRef, handleNewThread } =
    useHandleNewThread();
  const [pickedTarget, setPickedTarget] = useState(FOLLOW_THREAD);
  const [bookOpen, setBookOpen] = useState(false);
  const [cast, setCast] = useState<Cast | null>(null);
  const castTimer = useRef<number | null>(null);

  const targets = projects.filter(
    (project) => project.archivedAt == null && project.isScratch !== true,
  );
  const keyOf = (project: (typeof targets)[number]) =>
    scopedProjectKey(scopeProjectRef(project.environmentId, project.id));
  const openThread = activeThread ?? activeDraftThread;
  const followedKey = openThread
    ? scopedProjectKey(scopeProjectRef(openThread.environmentId, openThread.projectId))
    : null;
  const defaultKey = defaultProjectRef ? scopedProjectKey(defaultProjectRef) : null;
  const byKey = (key: string | null) => targets.find((project) => keyOf(project) === key);
  const followed = byKey(followedKey) ?? byKey(defaultKey);
  // A picked project that has since gone away falls back to following the open thread.
  const picked = byKey(pickedTarget);
  const target = picked ?? followed;

  const environmentName = (project: (typeof targets)[number]) =>
    environments.length > 1
      ? environments.find((entry) => entry.environmentId === project.environmentId)?.label
      : undefined;
  const nameOf = (project: (typeof targets)[number]) => {
    const machine = environmentName(project);
    return machine ? `${project.title} (${machine})` : project.title;
  };
  const targetName = target ? nameOf(target) : null;

  const cancelCast = () => {
    if (castTimer.current === null) return;
    window.clearTimeout(castTimer.current);
    castTimer.current = null;
    setCast(null);
  };

  const release = async (next: Cast, send: boolean) => {
    castTimer.current = null;
    setCast({ ...next, phase: "sending" });
    const result = await castSpell({
      spell: next.spell,
      projectRef: next.projectRef,
      send,
      router,
      handleNewThread,
    });
    setCast(null);
    if (!result.ok) {
      toastManager.add(
        stackedThreadToast({
          type: "warning",
          title: result.title,
          description: result.description,
        }),
      );
    }
  };

  const startSpell = (spell: Spell, send: boolean) => {
    if (cast !== null) {
      if (cast.phase === "casting" && cast.spell.id === spell.id) cancelCast();
      return;
    }
    if (!target) {
      toastManager.add(
        stackedThreadToast({
          type: "warning",
          title: "You have no target",
          description: "Add a project first, then cast again.",
        }),
      );
      return;
    }
    // The target is fixed when the cast starts, so changing threads mid-cast cannot redirect it.
    const next: Cast = {
      spell,
      projectRef: scopeProjectRef(target.environmentId, target.id),
      targetName: nameOf(target),
      phase: "casting",
    };
    if (!send) {
      void release(next, false);
      return;
    }
    setCast(next);
    castTimer.current = window.setTimeout(() => void release(next, true), CAST_TIME_MS);
  };

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape" && castTimer.current !== null) {
      event.preventDefault();
      event.stopPropagation();
      cancelCast();
      return;
    }
    const wanted = isMac ? event.ctrlKey && !event.altKey : event.altKey && !event.ctrlKey;
    if (!wanted || event.metaKey || event.shiftKey || event.repeat || event.isComposing) return;
    if (isTerminalFocused() || document.querySelector('[role="dialog"]')) return;
    const spell = SPELLS[SLOT_KEYS.findIndex((key) => key.code === event.code)];
    if (!spell) return;
    event.preventDefault();
    event.stopPropagation();
    startSpell(spell, true);
  });

  const stopTimer = useEffectEvent(() => {
    if (castTimer.current !== null) window.clearTimeout(castTimer.current);
  });

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- window hotkeys, and a pending cast must not outlive the bar
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener("keydown", listener, true);
    return () => {
      window.removeEventListener("keydown", listener, true);
      stopTimer();
    };
  }, []);

  return (
    <section className="sf-bar" aria-label="Spells">
      {cast ? (
        <div className="sf-cast" data-phase={cast.phase} role="status">
          <span
            className="sf-cast-fill"
            style={{ animationDuration: `${CAST_TIME_MS}ms` }}
            aria-hidden
          />
          <span className="sf-cast-label">
            {cast.spell.name}
            <small>
              {cast.phase === "casting"
                ? `on ${cast.targetName}. Esc to cancel`
                : `opening a thread in ${cast.targetName}`}
            </small>
          </span>
        </div>
      ) : null}

      <label className="sf-target">
        <span>Target</span>
        <select
          value={picked ? pickedTarget : FOLLOW_THREAD}
          onChange={(event) => setPickedTarget(event.target.value)}
        >
          <option value={FOLLOW_THREAD}>
            {followed ? `${nameOf(followed)} (current)` : "No project"}
          </option>
          {targets.map((project) => (
            <option key={keyOf(project)} value={keyOf(project)}>
              {nameOf(project)}
            </option>
          ))}
        </select>
      </label>

      <div className="sf-slots-frame">
        <img className="sf-endcap" data-side="left" src={endcap} alt="" draggable={false} />
        <div className="sf-slots">
          {SPELLS.map((spell, index) => (
            <Tooltip key={spell.id}>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    className="sf-slot"
                    aria-label={`Cast ${spell.name}`}
                    data-casting={cast?.spell.id === spell.id ? "" : undefined}
                    aria-disabled={cast !== null && cast.spell.id !== spell.id}
                    onClick={(event) => startSpell(spell, !event.shiftKey)}
                  />
                }
              >
                <SpellIcon spell={spell} />
                {SLOT_KEYS[index] ? <kbd>{SLOT_KEYS[index].label}</kbd> : null}
              </TooltipTrigger>
              <TooltipPopup side="top" className="sf-tooltip">
                <strong>{spell.name}</strong>
                <span className="sf-tooltip-meta">
                  <span>{CAST_TIME_MS / 1000} sec cast</span>
                  {SLOT_KEYS[index] ? (
                    <span>{`${hotkeyPrefix}${SLOT_KEYS[index].label}`}</span>
                  ) : null}
                </span>
                <span className="sf-tooltip-body">{spell.summary}</span>
                <span className="sf-tooltip-effect">{spell.effect}</span>
                <span className="sf-tooltip-hint">Shift-click to edit before sending</span>
              </TooltipPopup>
            </Tooltip>
          ))}
        </div>
        <img className="sf-endcap" data-side="right" src={endcap} alt="" draggable={false} />
      </div>

      <button type="button" className="sf-button sf-open-book" onClick={() => setBookOpen(true)}>
        <BookOpenIcon aria-hidden />
        Spellbook
      </button>
      <Spellbook
        open={bookOpen}
        onOpenChange={setBookOpen}
        targetName={targetName}
        busy={cast !== null}
        onUse={startSpell}
      />
    </section>
  );
}

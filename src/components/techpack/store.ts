"use client";

/**
 * Shared state for the tech pack hero: the builder writes the draft here and the live garment preview reads it.
 * A tiny external store (useSyncExternalStore) rather than context, so the builder (loaded with ssr: false) and the
 * preview (a sibling in the section) share one source of truth without a provider around both.
 * The draft is read from localStorage on first use; the builder still saves it (debounced) as before.
 */
import type { TechPack, View } from "@/content/techpack";
import { loadDraft } from "./logic";

export interface DraftSnapshot {
  data: TechPack;
  step: number;
}

type Listener = () => void;

function createStore<T>(init: () => T) {
  let value: T | null = null;
  const listeners = new Set<Listener>();
  return {
    get(): T {
      if (value === null) value = init();
      return value;
    },
    set(next: T) {
      if (next === value) return;
      value = next;
      listeners.forEach((l) => l());
    },
    subscribe(l: Listener) {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
  };
}

const draft = createStore<DraftSnapshot>(loadDraft);

export const subscribeDraft = draft.subscribe;
export const getDraft = draft.get;

export function setDraftData(fn: (d: TechPack) => TechPack): void {
  const cur = draft.get();
  const data = fn(cur.data);
  if (data !== cur.data) draft.set({ ...cur, data });
}

export function setDraftStep(step: number): void {
  const cur = draft.get();
  if (step !== cur.step) draft.set({ ...cur, step });
}

/**
 * What the visitor is working on in the artwork step, so the preview can turn to it:
 * the selected placement zone and the side of the sketch they are looking at.
 */
export interface PreviewFocus {
  zone: string | null;
  view: View | null;
}

const NO_FOCUS: PreviewFocus = { zone: null, view: null };
const focus = createStore<PreviewFocus>(() => NO_FOCUS);

export const subscribeFocus = focus.subscribe;
export const getFocus = focus.get;
export const getServerFocus = () => NO_FOCUS;

export function setPreviewFocus(next: PreviewFocus): void {
  const cur = focus.get();
  if (cur.zone !== next.zone || cur.view !== next.view) focus.set(next.zone === null && next.view === null ? NO_FOCUS : next);
}

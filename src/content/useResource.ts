// Shared fetch state for the page's one-shot reads (docs/ARCHITECTURE.md section 5.2).
// A module-level cache holds one entry per key, so sections that need the same data share one
// request. retry() starts a fresh request and every component using that key sees it.

import { useCallback, useSyncExternalStore } from "react";

export type ResourceState<T> =
  | { status: "loading"; data?: undefined }
  | { status: "error"; data?: undefined; error: unknown }
  | { status: "ready"; data: T };

export type Resource<T> = ResourceState<T> & { retry: () => void };

interface Entry {
  promise: Promise<unknown>;
  state: ResourceState<unknown>;
  listeners: Set<() => void>;
}

const entries = new Map<string, Entry>();

function start(key: string, fetcher: () => Promise<unknown>): Entry {
  // Runs the fetcher in a microtask, so a synchronous throw becomes a rejection like any other failure.
  const promise = Promise.resolve().then(fetcher);
  const entry = entries.get(key) ?? { promise, state: { status: "loading" }, listeners: new Set() };
  entry.promise = promise;
  entry.state = { status: "loading" };
  entries.set(key, entry);

  const settle = (state: ResourceState<unknown>) => {
    // A retry may have replaced this request while it was in flight.
    if (entry.promise !== promise) return;
    entry.state = state;
    entry.listeners.forEach((listener) => listener());
  };
  promise.then(
    (data) => settle({ status: "ready", data }),
    (error: unknown) => {
      console.error(`[content] ${key} failed to load:`, error);
      settle({ status: "error", error });
    },
  );

  entry.listeners.forEach((listener) => listener());
  return entry;
}

function entryFor(key: string, fetcher: () => Promise<unknown>): Entry {
  return entries.get(key) ?? start(key, fetcher);
}

/** The cached promise for `key`, starting the request if there isn't one. For loaders that build on other resources. */
export function loadResource<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  return entryFor(key, fetcher).promise as Promise<T>;
}

/** Starts a fresh request for `key`, replacing the cached one. */
export function retryResource<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  return start(key, fetcher).promise as Promise<T>;
}

/**
 * Fetch state for `key`. `fetcher` runs only when nothing is cached for the key yet, so pass a
 * module-level function, not an inline one.
 */
export function useResource<T>(key: string, fetcher: () => Promise<T>): Resource<T> {
  const subscribe = useCallback(
    (listener: () => void) => {
      const { listeners } = entryFor(key, fetcher);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    [key, fetcher],
  );
  const state = useSyncExternalStore(subscribe, () => entryFor(key, fetcher).state);
  const retry = useCallback(() => {
    void retryResource(key, fetcher);
  }, [key, fetcher]);

  // The entry for `key` only ever holds results of this key's fetcher, so its data is a T.
  return { ...(state as ResourceState<T>), retry };
}

'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';

import { useWeeklyMode } from './mode';
import type { KeepState, WeeklyInput } from './types';

/**
 * 프로토타입 저장소. DB·API 없이 브라우저 localStorage에만 저장한다.
 * 키는 계정 ID로 나눠 같은 브라우저의 다른 계정과 섞이지 않게 한다.
 * useSyncExternalStore로 읽어 서버 렌더링(빈 값)과 클라이언트 복원 간 hydration 불일치를 피한다.
 */
const INPUT_STORAGE_PREFIX = 'mea:weekly-feb-w1:input:v1:';
const KEEP_STORAGE_PREFIX = 'mea:weekly-feb-w1:keep:v1:';
const CHANGE_EVENT = 'mea-weekly-feb-w1-storage';

export function emptyInput(): WeeklyInput {
  return {
    version: 1,
    updatedAt: null,
    step: 0,
    step0: { timing: null, viewedMonth: 2 },
    step1: {
      interests: [],
      interestUnsure: false,
      families: [],
      familyUnsure: false,
      confidence: 3,
      parent: null,
      parentNote: '',
    },
    step2: { picks: [], excludes: [], favorite: null, favoriteReason: '' },
    step3: {
      reactions: {},
      affordability: {},
      strengths: [],
      burdens: [],
      strengthReason: '',
      teaching: null,
    },
    step4: {
      main: { type: null, title: '', why: '' },
      extrasOpen: false,
      extras: [],
      aptitude: { name: '', result: '', agreement: null },
      parentView: { content: '', agreement: null },
    },
    step5: {
      tracks: [],
      choices: [null, null, null],
      confidenceType: null,
      noteToConsultant: '',
    },
  };
}

export function emptyKeep(): KeepState {
  return {
    version: 1,
    mentors: [],
    labs: [],
    topics: [],
    club: { plan: null, reason: '' },
    firstTask: { taskId: null, connection: '' },
    confirmed: null,
  };
}

type Obj = Record<string, unknown>;
const isObj = (value: unknown): value is Obj =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** 저장값을 기본 구조에 얕게(섹션 단위) 합쳐 구버전·손상 데이터를 방어한다. */
function mergeSections<T extends Obj>(base: T, raw: unknown): T {
  if (!isObj(raw)) return base;
  const result: Obj = { ...base };
  for (const key of Object.keys(base)) {
    const baseValue = base[key];
    const rawValue = raw[key];
    if (rawValue === undefined) continue;
    if (isObj(baseValue) && isObj(rawValue)) {
      result[key] = { ...baseValue, ...rawValue };
    } else if (Array.isArray(baseValue) === Array.isArray(rawValue)) {
      result[key] = rawValue;
    } else if (baseValue === null || rawValue === null) {
      result[key] = rawValue;
    } else if (typeof baseValue === typeof rawValue) {
      result[key] = rawValue;
    }
  }
  return result as T;
}

function parseInput(raw: string | null): WeeklyInput {
  if (!raw) return emptyInput();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isObj(parsed) || parsed.version !== 1) return emptyInput();
    const merged = mergeSections(emptyInput(), parsed);
    const choices = merged.step5.choices;
    merged.step5.choices = [
      choices[0] ?? null,
      choices[1] ?? null,
      choices[2] ?? null,
    ];
    return merged;
  } catch {
    return emptyInput();
  }
}

function parseKeep(raw: string | null): KeepState {
  if (!raw) return emptyKeep();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isObj(parsed) || parsed.version !== 1) return emptyKeep();
    return mergeSections(emptyKeep(), parsed);
  } catch {
    return emptyKeep();
  }
}

function readRaw(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function subscribe(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function writeRaw(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
    window.dispatchEvent(new Event(CHANGE_EVENT));
    return true;
  } catch {
    return false;
  }
}

const noopSubscribe = () => () => {};

/** 클라이언트에서 저장소를 읽을 수 있게 되었는지 (서버 렌더링 중에는 false) */
export function useHydrated() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

type Updater<T> = T | ((prev: T) => T);

function useStoredValue<T>(key: string, parse: (raw: string | null) => T) {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(key),
    () => null,
  );
  const value = useMemo(() => parse(raw), [raw, parse]);
  const setValue = useCallback(
    (updater: Updater<T>) => {
      const prev = parse(readRaw(key));
      const next =
        typeof updater === 'function'
          ? (updater as (prev: T) => T)(prev)
          : updater;
      return writeRaw(key, JSON.stringify(next));
    },
    [key, parse],
  );
  const clear = useCallback(() => writeRaw(key, null), [key]);
  return { value, hasStored: raw !== null, setValue, clear };
}

export function useWeeklyInput() {
  const { userId } = useWeeklyMode();
  const store = useStoredValue(INPUT_STORAGE_PREFIX + userId, parseInput);
  const { setValue } = store;
  const update = useCallback(
    (updater: (prev: WeeklyInput) => WeeklyInput) =>
      setValue((prev) => ({
        ...updater(prev),
        updatedAt: new Date().toISOString(),
      })),
    [setValue],
  );
  return { ...store, input: store.value, update };
}

export function useKeepState() {
  const { userId } = useWeeklyMode();
  const store = useStoredValue(KEEP_STORAGE_PREFIX + userId, parseKeep);
  return { ...store, keep: store.value };
}

export function toggleInList<T>(list: T[], item: T) {
  return list.includes(item)
    ? list.filter((value) => value !== item)
    : [...list, item];
}

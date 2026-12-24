import { useSyncExternalStore } from 'react';

import data from '@/dummydata/requests.json';

export type RequestRecord = (typeof data.requests)[number] & { backendId?: number };
export type RequestInput = Omit<RequestRecord, 'id' | 'date' | 'assignedBy' | 'backendId'>;

export const ENTITY_TYPES = ['NBFC', 'Society', 'Merchant'] as const;

// TODO: replace this in-memory store with the requests API.
let requests: RequestRecord[] = data.requests;
const listeners = new Set<() => void>();

function emit(next: RequestRecord[]) {
  requests = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useRequests() {
  return useSyncExternalStore(subscribe, () => requests);
}

export function useRequest(id: string | undefined) {
  return useRequests().find((request) => request.id === id);
}

export function updateRequest(id: string, input: RequestInput) {
  emit(requests.map((request) => (request.id === id ? { ...request, ...input } : request)));
}

/** A request is a duplicate when the same entity and type is already requested for the bank. */
export function hasDuplicateRequest(input: Pick<RequestInput, 'entity' | 'type' | 'bank'>) {
  const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
  return requests.some(
    (request) =>
      same(request.entity, input.entity) &&
      same(request.type, input.type) &&
      same(request.bank, input.bank),
  );
}

export function addRequest(input: RequestInput & Pick<RequestRecord, 'assignedBy' | 'date'>, backendId: number) {
  const id = String(Date.now());
  emit([{ ...input, id, backendId }, ...requests]);
  return id;
}

/** Formats a date the way the requests list shows it, e.g. "02 Sept 2026". */
export function formatRequestDate(date: Date) {
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function deleteRequest(id: string) {
  emit(requests.filter((request) => request.id !== id));
}

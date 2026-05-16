import { openDB } from 'idb';
import type { Client, Quote } from '@/types';

let _db: any = null;

export async function db() {
  if (_db) return _db;
  _db = await openDB('izy-work', 1, {
    upgrade(d) {
      if (!d.objectStoreNames.contains('clients')) {
        d.createObjectStore('clients', { keyPath: 'id' });
      }
      if (!d.objectStoreNames.contains('quotes')) {
        d.createObjectStore('quotes', { keyPath: 'id' });
      }
      if (!d.objectStoreNames.contains('meta')) {
        d.createObjectStore('meta');
      }
    },
  });
  return _db;
}

export async function listClients(): Promise<Client[]> {
  return (await db()).getAll('clients');
}
export async function saveClient(c: Client) {
  await (await db()).put('clients', c);
}
export async function deleteClient(id: string) {
  await (await db()).delete('clients', id);
}

export async function listQuotes(): Promise<Quote[]> {
  const all = await (await db()).getAll('quotes');
  return all.sort((a: Quote, b: Quote) => b.createdAt.localeCompare(a.createdAt));
}
export async function saveQuote(q: Quote) {
  await (await db()).put('quotes', q);
}
export async function getQuote(id: string): Promise<Quote | undefined> {
  return (await db()).get('quotes', id);
}

export async function setMeta(key: string, value: any) {
  await (await db()).put('meta', value, key);
}
export async function getMeta<T = any>(key: string): Promise<T | undefined> {
  return (await db()).get('meta', key);
}

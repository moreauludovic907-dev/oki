import { createClient } from '@supabase/supabase-js';
import { config, isSupabaseConfigured } from './config';
import * as localDB from './db';
import type { UserProfile } from '@/types';

let supabase: any = null;
if (isSupabaseConfigured()) {
  supabase = createClient(config.supabaseUrl, config.supabaseKey);
}

export async function signUp(email: string, _password: string, companyName: string) {
  if (supabase) {
    const { data, error } = await supabase.auth.signUp({
      email, password: _password,
      options: { data: { company_name: companyName } },
    });
    if (error) throw error;
    return data;
  }
  const profile: UserProfile = { id: 'local-user', email, companyName };
  await localDB.setMeta('profile', profile);
  await localDB.setMeta('session', { email, loggedAt: Date.now() });
  return { user: { id: 'local-user', email } };
}

export async function signIn(email: string, password: string) {
  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  }
  const existing = await localDB.getMeta<UserProfile>('profile');
  if (!existing) {
    await localDB.setMeta('profile', { id: 'local-user', email, companyName: 'Mon entreprise' });
  }
  await localDB.setMeta('session', { email, loggedAt: Date.now() });
  return { user: { id: 'local-user', email } };
}

export async function signOut() {
  if (supabase) await supabase.auth.signOut();
  await localDB.setMeta('session', null);
}

export async function getCurrentSession() {
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    return data.session;
  }
  const local = await localDB.getMeta<any>('session');
  return local && local.email ? local : null;
}

export async function getProfile(): Promise<UserProfile | null> {
  const local = await localDB.getMeta<UserProfile>('profile');
  return local ?? null;
}

import { useEffect, useState } from 'react';
import { TopBar } from '@/components/TopBar';
import { listClients, saveClient, deleteClient } from '@/lib/db';
import { uid } from '@/lib/quote';
import { Plus, Users, Trash2, X } from 'lucide-react';
import type { Client } from '@/types';

export function ClientsScreen() {
  const [clients, setClients] = useState<Client[]>([]);
  const [editing, setEditing] = useState<Client | null>(null);

  useEffect(() => { listClients().then(setClients); }, []);
  const refresh = () => listClients().then(setClients);

  const openNew = () => {
    setEditing({ id: uid(), name: '', email: '', phone: '', address: '', createdAt: new Date().toISOString() });
  };

  const save = async () => {
    if (!editing || !editing.name.trim()) return;
    await saveClient(editing);
    setEditing(null);
    refresh();
  };

  const remove = async (id: string) => {
    if (!confirm('Supprimer ce client ?')) return;
    await deleteClient(id);
    refresh();
  };

  return (
    <div className="pb-28">
      <TopBar title="Mes clients" right={
        <button onClick={openNew} className="cta-grad px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1">
          <Plus size={14} />
          Nouveau
        </button>
      } />

      <div className="px-5 pt-4">
        {clients.length === 0 ? (
          <div className="rounded-2xl p-10 glass-soft text-center mt-6">
            <Users size={32} className="mx-auto mb-3" style={{ color: 'var(--ink-faint)' }} />
            <p className="text-sm mb-2" style={{ color: 'var(--ink-dim)' }}>Aucun client enregistré</p>
            <button onClick={openNew} className="text-xs gradient-text font-semibold">+ Ajouter le premier</button>
          </div>
        ) : (
          <div className="space-y-2">
            {clients.map(c => (
              <div key={c.id} className="rounded-2xl p-4 glass-soft flex items-center gap-3">
                <div className="w-11 h-11 rounded-full flex items-center justify-center font-serif text-base font-medium flex-shrink-0 cta-grad">
                  {c.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{c.name}</p>
                  <p className="text-[11px]" style={{ color: 'var(--ink-faint)' }}>{c.email || c.phone || ''}</p>
                </div>
                <button onClick={() => setEditing(c)} className="text-xs gradient-text font-semibold">Éditer</button>
                <button onClick={() => remove(c.id)} className="text-red-400"><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4"
          style={{ background: 'rgba(5,4,20,0.85)', backdropFilter: 'blur(12px)' }} onClick={() => setEditing(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-3xl p-6 glass screen-enter">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-xl">{editing.name ? 'Éditer client' : 'Nouveau client'}</h3>
              <button onClick={() => setEditing(null)} className="w-8 h-8 rounded-full glass-soft flex items-center justify-center">
                <X size={16} />
              </button>
            </div>
            <div className="space-y-2 mb-4">
              <input type="text" placeholder="Nom / Société *" value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full rounded-2xl px-4 py-3 text-sm glass-soft outline-none" />
              <input type="email" placeholder="Email" value={editing.email || ''}
                onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                className="w-full rounded-2xl px-4 py-3 text-sm glass-soft outline-none" />
              <input type="tel" placeholder="Téléphone" value={editing.phone || ''}
                onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                className="w-full rounded-2xl px-4 py-3 text-sm glass-soft outline-none" />
              <textarea placeholder="Adresse" value={editing.address || ''}
                onChange={(e) => setEditing({ ...editing, address: e.target.value })}
                rows={2} className="w-full rounded-2xl px-4 py-3 text-sm glass-soft outline-none resize-none" />
            </div>
            <button onClick={save} className="cta-grad w-full py-3.5 rounded-2xl font-semibold text-sm">Enregistrer</button>
          </div>
        </div>
      )}
    </div>
  );
}

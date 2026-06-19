'use client';

import { useState, useEffect } from 'react';
import { useOfficeStore } from '@/store/office.store';
import { useAuthStore } from '@/store/auth.store';
import { apiClient } from '@/lib/api-client';
import { motion } from 'framer-motion';
import { X, Plus, Trash2, Loader2 } from 'lucide-react';

interface StickyNote {
  id: string;
  content: string;
  color: string;
  authorId: string;
  authorName?: string;
  author?: { name: string };
}

const NOTE_COLORS = ['#fef08a', '#a5f3fc', '#f9a8d4', '#86efac', '#fcd34d', '#c4b5fd'];

export function ZoneModal() {
  const { closeZoneModal, zoneModalId, zones } = useOfficeStore();
  const { user } = useAuthStore();
  const [notes, setNotes] = useState<StickyNote[]>([]);
  const [newNote, setNewNote] = useState('');
  const [selectedColor, setSelectedColor] = useState('#fef08a');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const zone = zones.find((z) => z.id === zoneModalId);
  const hasNotes = zone?.features.includes('sticky_notes') || zone?.features.includes('notes');

  useEffect(() => {
    if (!zoneModalId || !hasNotes) { setLoading(false); return; }

    apiClient
      .get<{ notes: StickyNote[] }>(`/zones/${zoneModalId}/notes`)
      .then((data) => setNotes(data.notes))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [zoneModalId, hasNotes]);

  const handleAddNote = async () => {
    if (!newNote.trim()) return;
    setAdding(true);
    try {
      const data = await apiClient.post<{ note: StickyNote }>(`/zones/${zoneModalId}/notes`, {
        content: newNote.trim(),
        color: selectedColor,
      });
      setNotes((prev) => [data.note, ...prev]);
      setNewNote('');
    } catch {}
    setAdding(false);
  };

  const handleDeleteNote = async (noteId: string) => {
    try {
      await apiClient.delete(`/zones/${zoneModalId}/notes/${noteId}`);
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
    } catch {}
  };

  if (!zone) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={closeZoneModal}
    >
      <div className="absolute inset-0 bg-sos-deep/80 backdrop-blur-sm" />

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="relative game-panel w-full max-w-lg shadow-2xl overflow-hidden max-h-[85vh] flex flex-col"
      >
        {/* Header */}
        <div
          className="game-panel-title flex items-center justify-between pr-3 shrink-0"
          style={{ borderLeftWidth: 4, borderLeftColor: zone.color }}
        >
          <div className="flex items-center gap-2">
            <span>{zone.icon}</span>
            <span>{zone.name}</span>
          </div>
          <button onClick={closeZoneModal} className="text-sos-gold-dk hover:text-sos-text">
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <p className="text-xs text-sos-text-dim">{zone.description}</p>

          {/* Features */}
          <div className="flex flex-wrap gap-1.5">
            {zone.features.map((f) => (
              <span
                key={f}
                className="text-[9px] font-pixel px-2 py-0.5 rounded-sm border"
                style={{ background: zone.color + '18', color: zone.color, borderColor: zone.color + '40' }}
              >
                {f.replace(/_/g, ' ')}
              </span>
            ))}
          </div>

          {/* Sticky notes */}
          {hasNotes && (
            <div>
              <h3 className="game-label mb-3">Sticky Notes</h3>

              {/* Add note */}
              <div className="mb-4 p-3 bg-[rgba(34,42,62,0.5)] rounded-sm border-2 border-[rgba(212,168,67,0.15)]">
                <textarea
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Add a note…"
                  rows={2}
                  maxLength={200}
                  className="w-full bg-transparent text-sm text-sos-text placeholder-sos-text-dim outline-none resize-none"
                />
                <div className="flex items-center justify-between mt-2">
                  <div className="flex gap-1.5">
                    {NOTE_COLORS.map((c) => (
                      <button
                        key={c}
                        onClick={() => setSelectedColor(c)}
                        className="w-5 h-5 rounded-sm transition-all border-2"
                        style={{
                          background: c,
                          borderColor: selectedColor === c ? '#a07828' : 'transparent',
                        }}
                      />
                    ))}
                  </div>
                  <button
                    onClick={handleAddNote}
                    disabled={!newNote.trim() || adding}
                    className="game-btn text-xs px-3 py-1.5 flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {adding ? <Loader2 size={11} className="animate-spin" /> : <Plus size={11} />}
                    Add
                  </button>
                </div>
              </div>

              {/* Notes grid */}
              {loading ? (
                <div className="flex justify-center py-6">
                  <Loader2 size={18} className="text-sos-text-dim animate-spin" />
                </div>
              ) : notes.length === 0 ? (
                <p className="text-xs text-sos-text-dim text-center py-4 italic">
                  No notes yet. Inscribe the first one!
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {notes.map((note) => (
                    <div
                      key={note.id}
                      className="relative p-3 rounded-sm text-sm leading-relaxed group border-2 border-black/10"
                      style={{ background: note.color, color: '#1a1a1a' }}
                    >
                      <p className="font-pixel text-[8px] text-black/60 mb-1">
                        {note.author?.name || note.authorName || 'Ally'}
                      </p>
                      <p className="text-sm text-black/80">{note.content}</p>

                      {(note.authorId === user?.id || user?.role === 'admin') && (
                        <button
                          onClick={() => handleDeleteNote(note.id)}
                          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 bg-black/10 hover:bg-black/20 rounded-sm transition-all"
                        >
                          <Trash2 size={11} className="text-black/60" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {!hasNotes && (
            <div className="text-center py-8 text-sos-text-dim text-sm italic">
              This zone has no interactive features yet.
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

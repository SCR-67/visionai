import React from 'react';
import { RegisteredPerson } from '../types';
import { UPLOAD_BASE } from '../services/api';
import { Trash2, Calendar, Fingerprint, ShieldCheck } from 'lucide-react';

interface FaceCardProps {
  person: RegisteredPerson;
  onDelete: (id: number, name: string) => void;
}

export const FaceCard: React.FC<FaceCardProps> = ({ person, onDelete }) => {
  const imageUrl = person.image_url.startsWith('http')
    ? person.image_url
    : `${UPLOAD_BASE}${person.image_url}`;

  return (
    <div className="glass-panel group relative overflow-hidden rounded-2xl border border-slate-800/90 p-4 transition-all duration-300 hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/10">
      <div className="flex items-start gap-4">
        {/* Photo Container */}
        <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-slate-900 border border-slate-700/60 shadow-inner">
          <img
            src={imageUrl}
            alt={person.name}

            onError={(e) => {
              // Fallback placeholder if image path fails
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=faces';
            }}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute bottom-1 right-1 rounded-full bg-emerald-500/90 p-0.5 shadow">
            <ShieldCheck className="h-3 w-3 text-white" />
          </div>
        </div>

        {/* Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-base font-bold text-white truncate group-hover:text-cyan-300 transition-colors">
              {person.name}
            </h4>
            <button
              onClick={() => onDelete(person.id, person.name)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
              title="Delete registered face"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-2 space-y-1 text-xs text-slate-400">
            <div className="flex items-center gap-1.5">
              <Fingerprint className="h-3.5 w-3.5 text-indigo-400" />
              <span>128-d Vector Enrolled</span>
            </div>
            {person.created_at && (
              <div className="flex items-center gap-1.5 text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                <span>{person.created_at}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {person.notes && (
        <div className="mt-3 pt-2 border-t border-slate-800/80 text-[11px] text-slate-400 italic truncate">
          "{person.notes}"
        </div>
      )}
    </div>
  );
};

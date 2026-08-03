import React, { useState } from 'react';
import {
  AppWindow,
  X,
  Clipboard,
  Check,
  Minimize2,
  Maximize2,
  FileText,
  Mail,
  Zap,
  ArrowRight
} from 'lucide-react';
import { DDMSDraft, EmailParseResult } from '../types';
import { parseRawEmailText, formatEmailsForClipboard } from '../utils/emailParser';

interface CompanionWidgetProps {
  isOpen: boolean;
  onClose: () => void;
  draft: DDMSDraft;
  parseResult: EmailParseResult;
  onUpdateParseResult: (res: EmailParseResult) => void;
}

export const CompanionWidget: React.FC<CompanionWidgetProps> = ({
  isOpen,
  onClose,
  draft,
  parseResult,
  onUpdateParseResult,
}) => {
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [quickPaste, setQuickPaste] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleQuickParse = (text: string) => {
    setQuickPaste(text);
    if (text.trim()) {
      const res = parseRawEmailText(text);
      onUpdateParseResult(res);
    }
  };

  const handleCopy = (key: string, value: string) => {
    if (!value) return;
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const formattedTo = draft.recipientsTo.join('; ') || formatEmailsForClipboard(parseResult.toEmails, 'ddms');
  const formattedCc = draft.recipientsCc.join('; ') || formatEmailsForClipboard(parseResult.ccEmails, 'ddms');

  return (
    <div className="fixed bottom-4 right-4 z-50 w-80 sm:w-96 bg-slate-900 text-white rounded-2xl border-2 border-amber-400 shadow-2xl transition-all overflow-hidden flex flex-col">
      {/* Companion Window Top Bar */}
      <div className="bg-slate-950 p-3 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-amber-400 animate-ping" />
          <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
            <AppWindow className="w-4 h-4 text-blue-400" />
            Tetingkap Pembantu DDMS
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition"
            title={isMinimized ? 'Buka Tetingkap' : 'Kuncupkan'}
          >
            {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-red-400 rounded hover:bg-slate-800 transition"
            title="Tutup Tetingkap"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Body */}
      {!isMinimized && (
        <div className="p-3.5 space-y-3 max-h-[460px] overflow-y-auto text-xs">
          {/* Quick Paste Zone */}
          <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800 space-y-1.5">
            <label className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-400" /> Tampal Pantas E-Mel (Pintas Cepat)
            </label>
            <textarea
              value={quickPaste}
              onChange={e => handleQuickParse(e.target.value)}
              placeholder="Tampal teks e-mel di sini untuk ekstrak segera..."
              rows={2}
              className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400 font-mono"
            />
          </div>

          {/* Quick Copy Buttons Stack for DDMS Entry */}
          <div className="space-y-2">
            <div className="text-[10px] font-bold uppercase text-slate-400">
              Salin Medan Ke DDMS:
            </div>

            {/* TO Recipients */}
            <div className="bg-slate-800/80 p-2 rounded-lg border border-slate-700 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[10px] font-bold text-blue-300 block">TO (Kepada)</span>
                <p className="text-[11px] font-mono text-slate-200 truncate">
                  {formattedTo || 'Tiada e-mel TO'}
                </p>
              </div>
              <button
                onClick={() => handleCopy('to', formattedTo)}
                disabled={!formattedTo}
                className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded text-[11px] transition shrink-0 flex items-center gap-1 disabled:opacity-40"
              >
                {copiedKey === 'to' ? <Check className="w-3 h-3 text-amber-300" /> : <Clipboard className="w-3 h-3" />}
                <span>{copiedKey === 'to' ? 'Disalin' : 'Salin'}</span>
              </button>
            </div>

            {/* CC Recipients */}
            <div className="bg-slate-800/80 p-2 rounded-lg border border-slate-700 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[10px] font-bold text-amber-300 block">CC (Salinan)</span>
                <p className="text-[11px] font-mono text-slate-200 truncate">
                  {formattedCc || 'Tiada e-mel CC'}
                </p>
              </div>
              <button
                onClick={() => handleCopy('cc', formattedCc)}
                disabled={!formattedCc}
                className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold rounded text-[11px] transition shrink-0 flex items-center gap-1 disabled:opacity-40"
              >
                {copiedKey === 'cc' ? <Check className="w-3 h-3 text-white" /> : <Clipboard className="w-3 h-3" />}
                <span>{copiedKey === 'cc' ? 'Disalin' : 'Salin'}</span>
              </button>
            </div>

            {/* Minit Tindakan */}
            <div className="bg-slate-800/80 p-2 rounded-lg border border-slate-700 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-emerald-300">Minit Tindakan</span>
                <button
                  onClick={() => handleCopy('minit', draft.minitTindakan)}
                  disabled={!draft.minitTindakan}
                  className="px-2 py-0.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-[10px] transition shrink-0 flex items-center gap-1 disabled:opacity-40"
                >
                  {copiedKey === 'minit' ? <Check className="w-3 h-3 text-amber-300" /> : <Clipboard className="w-3 h-3" />}
                  <span>Salin Minit</span>
                </button>
              </div>
              <p className="text-[11px] text-slate-300 line-clamp-2 bg-slate-950 p-1.5 rounded font-sans">
                {draft.minitTindakan || 'Tiada minit dimasukkan dalam Draf.'}
              </p>
            </div>
          </div>

          <p className="text-[10px] text-slate-400 text-center italic">
            Petua: Letakkan tetingkap ini bersebelahan tab DDMS anda untuk salin & tampal dengan pantas!
          </p>
        </div>
      )}
    </div>
  );
};

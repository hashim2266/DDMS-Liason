import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Clipboard,
  Check,
  Send,
  Layers,
  Shield,
  FileCheck,
  AlertCircle,
  Plus,
  Trash2,
  Share2
} from 'lucide-react';
import { DDMSDraft } from '../types';

interface DDMSFormBuilderProps {
  draft: DDMSDraft;
  onUpdateDraft: (draft: DDMSDraft) => void;
}

export const DDMSFormBuilder: React.FC<DDMSFormBuilderProps> = ({
  draft,
  onUpdateDraft,
}) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [newAttachment, setNewAttachment] = useState<string>('');

  const handleCopy = (fieldKey: string, value: string) => {
    if (!value) return;
    navigator.clipboard.writeText(value);
    setCopiedField(fieldKey);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleCopyAllPayload = () => {
    const fullPayload = `================================================
BORANG SERAHAN / MINIT DDMS 2.0 (DRAF BANTUAN)
================================================
NO. RUJUKAN FAIL : ${draft.fileRefNo || 'Tiada'}
TAJUK / PERKARA  : ${draft.subject || 'Tiada'}
KESELAMATAN      : ${draft.confidentiality}
KESEGERAAN       : ${draft.urgency}

PENERIMA (TO) :
${draft.recipientsTo.join('; ') || 'Tiada'}

SALINAN (CC) :
${draft.recipientsCc.join('; ') || 'Tiada'}

MINIT TINDAKAN / ARAHAN :
------------------------------------------------
${draft.minitTindakan || 'Tiada minit dimasukkan.'}
------------------------------------------------

SENARAI LAMPIRAN :
${draft.attachmentNames.length > 0 ? draft.attachmentNames.map((a, i) => `${i + 1}. ${a}`).join('\n') : 'Tiada lampiran'}
================================================`;

    navigator.clipboard.writeText(fullPayload);
    setCopiedField('full-payload');
    setTimeout(() => setCopiedField(null), 2500);
  };

  const handleAddAttachment = () => {
    if (!newAttachment.trim()) return;
    onUpdateDraft({
      ...draft,
      attachmentNames: [...draft.attachmentNames, newAttachment.trim()],
    });
    setNewAttachment('');
  };

  const handleRemoveAttachment = (index: number) => {
    onUpdateDraft({
      ...draft,
      attachmentNames: draft.attachmentNames.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 text-white rounded-xl p-5 shadow-sm border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-indigo-600 text-white font-bold text-xs px-2.5 py-0.5 rounded uppercase">
              Simulasi Draf DDMS 2.0
            </span>
            <span className="text-xs text-indigo-300 font-medium">Borang Penghantaran Rekod</span>
          </div>
          <h2 className="text-lg font-bold">Penyedia Draf Transaksi DDMS & Minit</h2>
          <p className="text-xs text-slate-300">
            Sediakan keseluruhan draf maklumat penghantaran DDMS di sini. Anda boleh menyalin setiap medan satu-per-satu atau menyalin keseluruhan draf serahan dengan satu klik.
          </p>
        </div>

        <button
          onClick={handleCopyAllPayload}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow-md transition flex items-center gap-2 shrink-0"
        >
          {copiedField === 'full-payload' ? <Check className="w-4 h-4 text-amber-300" /> : <Clipboard className="w-4 h-4" />}
          <span>{copiedField === 'full-payload' ? 'Telah Disalin!' : 'Salin Keseluruhan Draf DDMS'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Form Controls */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
            Maklumat Borang DDMS
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                No. Rujukan Fail DDMS
              </label>
              <div className="flex gap-1">
                <input
                  type="text"
                  value={draft.fileRefNo}
                  onChange={e => onUpdateDraft({ ...draft, fileRefNo: e.target.value })}
                  placeholder="Contoh: JPM.BPM.600-1/2/3(14)"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-slate-900 dark:text-white"
                />
                <button
                  onClick={() => handleCopy('refNo', draft.fileRefNo)}
                  className="px-2.5 py-1 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 rounded text-slate-700 dark:text-slate-300 transition"
                  title="Salin Rujukan Fail"
                >
                  {copiedField === 'refNo' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Clipboard className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Tahap Kesegeraan
              </label>
              <select
                value={draft.urgency}
                onChange={e => onUpdateDraft({ ...draft, urgency: e.target.value as any })}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
              >
                <option value="Biasa">Biasa</option>
                <option value="Segera">Segera</option>
                <option value="Sangat Segera">Sangat Segera</option>
              </select>
            </div>
          </div>

          <div className="text-xs">
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Tajuk Surat / Perkara E-Mel MyGovUC
            </label>
            <div className="flex gap-1">
              <input
                type="text"
                value={draft.subject}
                onChange={e => onUpdateDraft({ ...draft, subject: e.target.value })}
                placeholder="Tajuk e-mel / surat rasmi..."
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
              />
              <button
                onClick={() => handleCopy('subject', draft.subject)}
                className="px-2.5 py-1 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 rounded text-slate-700 dark:text-slate-300 transition"
                title="Salin Tajuk"
              >
                {copiedField === 'subject' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Clipboard className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Recipients TO & CC */}
          <div className="space-y-3 pt-2">
            <div>
              <div className="flex items-center justify-between mb-1 text-xs">
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Senarai Penerima (TO / Kepada) - {draft.recipientsTo.length}
                </label>
                <button
                  onClick={() => handleCopy('to', draft.recipientsTo.join('; '))}
                  disabled={draft.recipientsTo.length === 0}
                  className="text-blue-600 font-semibold hover:underline flex items-center gap-1 disabled:opacity-40"
                >
                  {copiedField === 'to' ? <Check className="w-3 h-3 text-emerald-600" /> : <Clipboard className="w-3 h-3" />}
                  <span>Salin TO (;)</span>
                </button>
              </div>
              <textarea
                value={draft.recipientsTo.join('; ')}
                onChange={e =>
                  onUpdateDraft({
                    ...draft,
                    recipientsTo: e.target.value.split(';').map(s => s.trim()).filter(Boolean),
                  })
                }
                rows={2}
                placeholder="email1@gov.my; email2@gov.my"
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1 text-xs">
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Salinan Kpd (CC) - {draft.recipientsCc.length}
                </label>
                <button
                  onClick={() => handleCopy('cc', draft.recipientsCc.join('; '))}
                  disabled={draft.recipientsCc.length === 0}
                  className="text-blue-600 font-semibold hover:underline flex items-center gap-1 disabled:opacity-40"
                >
                  {copiedField === 'cc' ? <Check className="w-3 h-3 text-emerald-600" /> : <Clipboard className="w-3 h-3" />}
                  <span>Salin CC (;)</span>
                </button>
              </div>
              <textarea
                value={draft.recipientsCc.join('; ')}
                onChange={e =>
                  onUpdateDraft({
                    ...draft,
                    recipientsCc: e.target.value.split(';').map(s => s.trim()).filter(Boolean),
                  })
                }
                rows={2}
                placeholder="cc_email1@gov.my; cc_email2@gov.my"
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Minit Tindakan Field */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <label className="font-bold text-slate-900 dark:text-slate-100">
                Minit Tindakan / Arahan DDMS
              </label>
              <button
                onClick={() => handleCopy('minit', draft.minitTindakan)}
                disabled={!draft.minitTindakan}
                className="text-emerald-600 font-bold hover:underline flex items-center gap-1 disabled:opacity-40"
              >
                {copiedField === 'minit' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Clipboard className="w-3.5 h-3.5" />}
                <span>Salin Minit sahaja</span>
              </button>
            </div>
            <textarea
              value={draft.minitTindakan}
              onChange={e => onUpdateDraft({ ...draft, minitTindakan: e.target.value })}
              rows={4}
              placeholder="Tuliskan minit tindakan di sini atau pilih dari Penjana Minit..."
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
            />
          </div>

          {/* Attachment Checklist */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
              Senarai Lampiran / Fail Terlibat
            </label>
            <div className="flex gap-2 text-xs">
              <input
                type="text"
                value={newAttachment}
                onChange={e => setNewAttachment(e.target.value)}
                placeholder="Nama fail lampiran e.g. Surat_Permohonan.pdf"
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
              />
              <button
                onClick={handleAddAttachment}
                className="px-3 py-1.5 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-500 shrink-0"
              >
                Tambah
              </button>
            </div>

            {draft.attachmentNames.length > 0 && (
              <ul className="space-y-1 text-xs">
                {draft.attachmentNames.map((att, idx) => (
                  <li key={idx} className="flex items-center justify-between p-2 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                    <span className="font-mono text-[11px] truncate">{att}</span>
                    <button
                      onClick={() => handleRemoveAttachment(idx)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Right Column: Live Output Preview Card */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 text-slate-100 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4 sticky top-20">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <FileCheck className="w-4 h-4 text-amber-400" />
                Paparan Draf DDMS 2.0
              </span>
              <span className="bg-blue-900 text-blue-200 text-[10px] font-bold px-2 py-0.5 rounded">
                Sedia Disalin
              </span>
            </div>

            <div className="space-y-3 text-xs font-mono">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Rujukan Fail:</span>
                <p className="text-white font-bold">{draft.fileRefNo || '(Belum diisi)'}</p>
              </div>

              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Tajuk Surat:</span>
                <p className="text-white">{draft.subject || '(Belum diisi)'}</p>
              </div>

              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Penerima TO ({draft.recipientsTo.length}):</span>
                <p className="text-emerald-300 break-all">{draft.recipientsTo.join('; ') || 'Tiada'}</p>
              </div>

              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Salinan CC ({draft.recipientsCc.length}):</span>
                <p className="text-amber-300 break-all">{draft.recipientsCc.join('; ') || 'Tiada'}</p>
              </div>

              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Minit Tindakan:</span>
                <p className="text-slate-200 bg-slate-950 p-3 rounded border border-slate-800 font-sans whitespace-pre-wrap mt-1">
                  {draft.minitTindakan || 'Tiada minit dimasukkan.'}
                </p>
              </div>
            </div>

            <button
              onClick={handleCopyAllPayload}
              className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold rounded-lg shadow transition flex items-center justify-center gap-2"
            >
              {copiedField === 'full-payload' ? <Check className="w-4 h-4 text-amber-300" /> : <Clipboard className="w-4 h-4" />}
              <span>Salin Semua Draf Untuk DDMS</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

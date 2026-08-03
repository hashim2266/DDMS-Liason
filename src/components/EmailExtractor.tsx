import React, { useState } from 'react';
import {
  Clipboard,
  Check,
  Sparkles,
  RotateCcw,
  UserCheck,
  Filter,
  ArrowRight,
  Shield,
  Layers,
  Search,
  CheckSquare,
  Square
} from 'lucide-react';
import { ExtractedEmail, EmailParseResult } from '../types';
import { parseRawEmailText, formatEmailsForClipboard } from '../utils/emailParser';

interface EmailExtractorProps {
  parseResult: EmailParseResult;
  onUpdateParseResult: (result: EmailParseResult) => void;
  onSendToDDMSDraft: (toEmails: string[], ccEmails: string[], subject?: string) => void;
}

const SAMPLE_MYGOVUC_TEXT = `From: ahmad.razak@mof.gov.my
Sent: Monday, August 3, 2026 9:15 AM
To: sitikhatijah@jpa.gov.my; zulkifli.hashim@pmo.gov.my; unit_ict@mampu.gov.my
Cc: pegawai_rekod@moh.gov.my; ksu_office@kdn.gov.my
Subject: FW: Permohonan Penyelarasan Integrasi DDMS 2.0 dan E-Mel Rasmi MyGovUC Bagi Sektor Awam

YBhg. Datuk/Datin/Tuan/Puan,

Merujuk kepada perbincangan bersama Jabatan Digital Negara (JDN) dan Kementerian Kewangan Malaysia, dilampirkan bersama dokumen permohonan pendaftaran e-mel rasmi ke dalam sistem DDMS.

Mohon pihak puan (JPA) dan Tuan Zulkifli (PMO) mengambil tindakan susulan berkenaan maklum balas pegawai penerima.

Sekian, terima kasih.

BERKHIDMAT UNTUK NEGARA

Ahmad Razak bin Mohamad
Pegawai Pentadbiran Diplomatik (PTD)
Bahagian Khidmat Pengurusan
Kementerian Kewangan Malaysia (MOF)`;

export const EmailExtractor: React.FC<EmailExtractorProps> = ({
  parseResult,
  onUpdateParseResult,
  onSendToDDMSDraft,
}) => {
  const [rawInput, setRawInput] = useState<string>(parseResult.rawText || '');
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [filterQuery, setFilterQuery] = useState<string>('');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<'all' | 'to' | 'cc'>('all');

  // Handle local parsing on text change
  const handleInputChange = (text: string) => {
    setRawInput(text);
    const result = parseRawEmailText(text);
    onUpdateParseResult(result);
  };

  const handleLoadSample = () => {
    handleInputChange(SAMPLE_MYGOVUC_TEXT);
  };

  const handleClear = () => {
    setRawInput('');
    onUpdateParseResult({
      allEmails: [],
      toEmails: [],
      ccEmails: [],
      bccEmails: [],
      rawText: '',
    });
  };

  // Toggle individual email selection
  const handleToggleSelect = (emailId: string) => {
    const updated = parseResult.allEmails.map(e =>
      e.id === emailId ? { ...e, isSelected: !e.isSelected } : e
    );
    const to = updated.filter(e => e.category === 'to' || e.category === 'general');
    const cc = updated.filter(e => e.category === 'cc');
    const bcc = updated.filter(e => e.category === 'bcc');

    onUpdateParseResult({
      ...parseResult,
      allEmails: updated,
      toEmails: to,
      ccEmails: cc,
      bccEmails: bcc,
    });
  };

  const handleSelectAll = (select: boolean) => {
    const updated = parseResult.allEmails.map(e => ({ ...e, isSelected: select }));
    onUpdateParseResult({
      ...parseResult,
      allEmails: updated,
    });
  };

  const handleCopy = (format: 'ddms' | 'semicolon' | 'comma' | 'newline' | 'names', targetCategory?: 'to' | 'cc') => {
    let emailsToFormat = parseResult.allEmails.filter(e => e.isSelected);
    if (targetCategory) {
      emailsToFormat = emailsToFormat.filter(e => e.category === targetCategory || (targetCategory === 'to' && e.category === 'general'));
    }

    const textToCopy = formatEmailsForClipboard(emailsToFormat, format);
    if (textToCopy) {
      navigator.clipboard.writeText(textToCopy);
      const tag = targetCategory ? `${format}-${targetCategory}` : format;
      setCopiedFormat(tag);
      setTimeout(() => setCopiedFormat(null), 2500);
    }
  };

  // AI Parse Email Thread via backend
  const handleAiParse = async () => {
    if (!rawInput.trim()) return;
    setIsAiLoading(true);
    try {
      const res = await fetch('/api/gemini/parse-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: rawInput }),
      });
      const data = await res.json();
      if (data.to || data.cc) {
        // Re-run local parser first to catch all structure
        const localParsed = parseRawEmailText(rawInput);
        if (data.subject) localParsed.detectedSubject = data.subject;
        if (data.sender) localParsed.detectedSender = data.sender;
        onUpdateParseResult(localParsed);
      }
    } catch (err) {
      console.error('AI Parse failed, falling back to local regex', err);
    } finally {
      setIsAiLoading(false);
    }
  };

  const filteredEmails = parseResult.allEmails.filter(email => {
    const matchesSearch =
      email.email.toLowerCase().includes(filterQuery.toLowerCase()) ||
      (email.name && email.name.toLowerCase().includes(filterQuery.toLowerCase())) ||
      (email.agencyBadge && email.agencyBadge.toLowerCase().includes(filterQuery.toLowerCase()));

    if (activeCategoryFilter === 'to') return matchesSearch && (email.category === 'to' || email.category === 'general');
    if (activeCategoryFilter === 'cc') return matchesSearch && email.category === 'cc';
    return matchesSearch;
  });

  const selectedCount = parseResult.allEmails.filter(e => e.isSelected).length;

  return (
    <div className="space-y-6">
      {/* Top Banner / Explanation Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5 text-slate-100 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-blue-600 text-white font-bold text-xs px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              Modul KPKM
            </span>
          </div>
          <h2 className="text-lg font-bold text-white">
            Pengekstrak & Pengemas Alamat E-mel MyGovUC
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Tampalkan teks penuh e-mel atau header dari MyGovUC / Outlook. Sistem akan mengekstrak, membersih, dan mengasingkan senarai e-mel penerima (TO & CC) secara automatik untuk disalin ke DDMS 2.0.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <button
            onClick={handleLoadSample}
            className="px-3 py-1.5 bg-blue-700 hover:bg-blue-600 text-white text-xs font-semibold rounded-lg shadow transition flex items-center gap-1.5 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Muat Teks Contoh</span>
          </button>
          {rawInput && (
            <button
              onClick={handleClear}
              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg transition border border-slate-700 flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Bersihkan</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Input Area with Continuous Animated Wind & Waving Flag Backdrop */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-blue-600" />
              Source Correspondence (MyGovUC / Outlook)
            </label>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-500/30 px-2 py-0.5 rounded-full uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                Angin KPKM Moving 🍃
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {rawInput.length > 0 ? `${rawInput.length} AKSARA` : 'SEDIA DITAMPAL'}
              </span>
            </div>
          </div>

          <div className="relative rounded-2xl border border-slate-300 dark:border-slate-800 bg-slate-950 p-4 shadow-2xl overflow-hidden group min-h-[380px] flex flex-col justify-between">
            {/* CONTINUOUS FULL-SIZE ANIMATED FLAG BACKDROP (Spans Entire Area) */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
              {/* Full Width & Height Waving Jalur Gemilang Flag Layer */}
              <div className="absolute inset-0 w-full h-full opacity-40 dark:opacity-35 animate-flag-full">
                <svg className="w-full h-full object-cover" viewBox="0 0 1400 800" preserveAspectRatio="none" fill="none">
                  {/* 14 Red and White Stripes */}
                  <rect width="1400" height="57" fill="#D21034" />
                  <rect y="57" width="1400" height="57" fill="#FFFFFF" />
                  <rect y="114" width="1400" height="57" fill="#D21034" />
                  <rect y="171" width="1400" height="57" fill="#FFFFFF" />
                  <rect y="228" width="1400" height="57" fill="#D21034" />
                  <rect y="285" width="1400" height="57" fill="#FFFFFF" />
                  <rect y="342" width="1400" height="57" fill="#D21034" />
                  <rect y="399" width="1400" height="57" fill="#FFFFFF" />
                  <rect y="456" width="1400" height="57" fill="#D21034" />
                  <rect y="513" width="1400" height="57" fill="#FFFFFF" />
                  <rect y="570" width="1400" height="57" fill="#D21034" />
                  <rect y="627" width="1400" height="57" fill="#FFFFFF" />
                  <rect y="684" width="1400" height="57" fill="#D21034" />
                  <rect y="741" width="1400" height="59" fill="#FFFFFF" />
                  {/* Royal Blue Canton */}
                  <rect width="700" height="456" fill="#000066" />
                  {/* Crescent */}
                  <path d="M 350 90 A 138 138 0 1 0 350 366 A 115 115 0 1 1 350 90 Z" fill="#FFC72C" />
                  {/* 14-pointed Federal Star */}
                  <polygon points="460,228 480,170 535,195 500,248 555,270 495,288 515,346 465,315 440,368 425,312 375,340 395,284 340,260 392,240 365,188 418,212" fill="#FFC72C" />
                </svg>
              </div>

              {/* Gradient Vignette & Shading for Depth */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/40" />

              {/* Animated Wind Streams */}
              <div className="absolute top-8 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-wind-1" />
              <div className="absolute top-1/2 left-0 w-full h-1 bg-gradient-to-r from-transparent via-amber-300/40 to-transparent animate-wind-2" />
              <div className="absolute bottom-12 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-300/40 to-transparent animate-wind-3" />

              {/* Floating Particles */}
              <div className="absolute bottom-6 left-1/4 w-3 h-3 rounded-full bg-emerald-400/50 blur-[1px] animate-particle-1" />
              <div className="absolute bottom-12 left-2/3 w-3.5 h-3.5 rounded-full bg-amber-300/50 blur-[1px] animate-particle-2" />
              <div className="absolute bottom-4 left-3/4 w-2 h-2 rounded-full bg-blue-400/50 blur-[1px] animate-particle-3" />
            </div>

            {/* TEXTAREA INPUT (Clean, Translucent & High Readability while typing) */}
            <div className="relative z-10 w-full h-full flex flex-col">
              <textarea
                value={rawInput}
                onChange={e => handleInputChange(e.target.value)}
                placeholder={`Tampalkan (Ctrl+V) teks e-mel penuh dari MyGovUC atau Outlook di sini...\n\nContoh:\nFrom: ahmad@mof.gov.my\nTo: sitikhatijah@jpa.gov.my; zulkifli@pmo.gov.my\nCc: unit_ict@mampu.gov.my`}
                rows={13}
                className="w-full flex-1 rounded-xl border border-white/20 dark:border-slate-700/60 bg-white/75 dark:bg-slate-900/75 backdrop-blur-md p-4 text-xs sm:text-sm font-mono text-slate-950 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 focus:outline-none shadow-2xl resize-y transition-all leading-relaxed"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              onClick={handleAiParse}
              disabled={isAiLoading || !rawInput.trim()}
              className="px-3.5 py-2 bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 hover:from-blue-600 hover:to-indigo-600 text-white text-xs font-semibold rounded-lg shadow-md transition flex items-center gap-1.5 disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{isAiLoading ? 'Memproses AI...' : 'Analisis Pintar AI'}</span>
            </button>

            {parseResult.detectedSubject && (
              <div className="text-xs text-slate-600 dark:text-slate-400 truncate max-w-[200px]" title={parseResult.detectedSubject}>
                <span className="font-semibold text-blue-600 dark:text-blue-400">Tajuk:</span> {parseResult.detectedSubject}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Parsed Email Addresses & One-Click Copy Controls */}
        <div className="lg:col-span-7 space-y-4">
          {/* Header & Filter Controls */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                  Alamat E-Mel Dikesan ({parseResult.allEmails.length})
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedCount} dipilih • Pilih format untuk disalin ke sistem DDMS
                </p>
              </div>

              {/* Category Filter Tabs */}
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg text-xs">
                <button
                  onClick={() => setActiveCategoryFilter('all')}
                  className={`px-2.5 py-1 rounded-md font-medium transition ${
                    activeCategoryFilter === 'all'
                      ? 'bg-blue-600 text-white font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Semua ({parseResult.allEmails.length})
                </button>
                <button
                  onClick={() => setActiveCategoryFilter('to')}
                  className={`px-2.5 py-1 rounded-md font-medium transition ${
                    activeCategoryFilter === 'to'
                      ? 'bg-blue-600 text-white font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  TO Kepada ({parseResult.toEmails.length})
                </button>
                <button
                  onClick={() => setActiveCategoryFilter('cc')}
                  className={`px-2.5 py-1 rounded-md font-medium transition ${
                    activeCategoryFilter === 'cc'
                      ? 'bg-blue-600 text-white font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  CC Salinan ({parseResult.ccEmails.length})
                </button>
              </div>
            </div>

            {/* Quick Copy Toolbar */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  onClick={() => handleSelectAll(true)}
                  className="text-blue-600 hover:underline font-medium flex items-center gap-1"
                >
                  <CheckSquare className="w-3.5 h-3.5" /> Pilih Semua
                </button>
                <span className="text-slate-300">|</span>
                <button
                  onClick={() => handleSelectAll(false)}
                  className="text-slate-500 hover:underline font-medium flex items-center gap-1"
                >
                  <Square className="w-3.5 h-3.5" /> Batal Semua
                </button>
              </div>

              {/* Action Copy Buttons */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => handleCopy('ddms')}
                  disabled={selectedCount === 0}
                  className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition flex items-center gap-1 disabled:opacity-40"
                  title="Salin dalam format Nama <email@gov.my>; sedia untuk DDMS"
                >
                  {copiedFormat === 'ddms' ? <Check className="w-3.5 h-3.5 text-amber-200" /> : <Clipboard className="w-3.5 h-3.5" />}
                  <span>Salin Format DDMS (;)</span>
                </button>

                <button
                  onClick={() => handleCopy('semicolon')}
                  disabled={selectedCount === 0}
                  className="px-2.5 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg shadow-sm transition flex items-center gap-1 disabled:opacity-40"
                  title="Salin e-mel dipisahkan Noktah Bertindih (;)"
                >
                  {copiedFormat === 'semicolon' ? <Check className="w-3.5 h-3.5 text-amber-200" /> : <Clipboard className="w-3.5 h-3.5" />}
                  <span>Salin Semicolon (;)</span>
                </button>

                <button
                  onClick={() => handleCopy('comma')}
                  disabled={selectedCount === 0}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-medium rounded-lg border border-slate-700 transition flex items-center gap-1 disabled:opacity-40"
                  title="Salin e-mel dipisahkan Koma (,)"
                >
                  {copiedFormat === 'comma' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Clipboard className="w-3.5 h-3.5" />}
                  <span>Koma (,)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Email List Table / Cards */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
            {filteredEmails.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <Filter className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  {rawInput.trim()
                    ? 'Tiada alamat e-mel padan dengan carian/penapis.'
                    : 'Tampalkan e-mel MyGovUC di sebelah kiri untuk melihat senarai e-mel yang diesktrak.'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-[380px] overflow-y-auto">
                {filteredEmails.map(item => (
                  <div
                    key={item.id}
                    onClick={() => handleToggleSelect(item.id)}
                    className={`p-3 flex items-center justify-between gap-3 cursor-pointer transition ${
                      item.isSelected
                        ? 'bg-blue-50/70 dark:bg-blue-950/30 hover:bg-blue-50 dark:hover:bg-blue-950/50'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={item.isSelected}
                        onChange={() => {}} // handled by row click
                        className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                            {item.name || item.email}
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                            {item.agencyBadge}
                          </span>
                          <span
                            className={`text-[10px] uppercase font-bold px-1.5 py-0.2 rounded ${
                              item.category === 'cc'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            }`}
                          >
                            {item.category.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                          {item.email}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={e => {
                        e.stopPropagation();
                        navigator.clipboard.writeText(item.email);
                        setCopiedFormat(`single-${item.id}`);
                        setTimeout(() => setCopiedFormat(null), 1500);
                      }}
                      className="px-2 py-1 text-[11px] font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded border border-slate-200 dark:border-slate-700 transition flex items-center gap-1 shrink-0"
                      title="Salin e-mel ini sahaja"
                    >
                      {copiedFormat === `single-${item.id}` ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Clipboard className="w-3 h-3" />
                      )}
                      <span>Salin</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Transfer to DDMS Draft Action */}
          {parseResult.allEmails.length > 0 && (
            <div className="bg-slate-900 text-white rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md border border-slate-800">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-amber-400" />
                  Langkah Seterusnya
                </div>
                <p className="text-xs text-slate-300">
                  Hantar {selectedCount} e-mel yang dipilih terus ke draf borang DDMS untuk menyediakan surat/minit rasmi.
                </p>
              </div>

              <button
                onClick={() => {
                  const to = parseResult.toEmails.filter(e => e.isSelected).map(e => e.email);
                  const cc = parseResult.ccEmails.filter(e => e.isSelected).map(e => e.email);
                  onSendToDDMSDraft(
                    to.length > 0 ? to : parseResult.allEmails.filter(e => e.isSelected).map(e => e.email),
                    cc,
                    parseResult.detectedSubject
                  );
                }}
                className="w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg shadow transition flex items-center justify-center gap-2 shrink-0"
              >
                <span>Hantar ke Draf DDMS</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Mail, FileText, BookUser, FileSpreadsheet, AppWindow, HelpCircle } from 'lucide-react';
import { ActiveTab } from '../types';
import kpkmLogo from '../assets/images/official_kpkm_logo_1785775428877.jpg';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  extractedCount: number;
  isCompanionOpen: boolean;
  setIsCompanionOpen: (open: boolean) => void;
  onOpenGuide: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  extractedCount,
  isCompanionOpen,
  setIsCompanionOpen,
  onOpenGuide,
}) => {
  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-lg">
      {/* Top Bar matching Sleek Interface theme */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-xl p-1.5 flex items-center justify-center shadow-md shadow-slate-950/50 shrink-0 overflow-hidden border border-slate-200">
            <img
              src={kpkmLogo}
              alt="Logo KPKM - Kementerian Pertanian dan Keterjaminan Makanan"
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white flex items-center gap-2">
                GovBridge Liaison & DDMS 2.0
              </h1>
              <span className="px-2 py-0.5 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold rounded uppercase tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Sesi Aktif KPKM
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Pengemas Correspondence E-Mel MyGovUC & Minit DDMS Pentadbiran KPKM
            </p>
          </div>
        </div>

        {/* Department Info & Quick Tools */}
        <div className="flex items-center gap-3">
          <div className="hidden md:block text-right pr-2 border-r border-slate-800">
            <p className="text-xs font-bold text-slate-200">Bahagian Pentadbiran, KPKM</p>
            <p className="text-[10px] text-slate-400">Kementerian Pertanian & Keterjaminan Makanan</p>
          </div>

          <button
            onClick={() => setIsCompanionOpen(!isCompanionOpen)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-sm ${
              isCompanionOpen
                ? 'bg-amber-400 text-slate-950 hover:bg-amber-300 ring-2 ring-amber-400/50'
                : 'bg-slate-800 text-amber-300 hover:bg-slate-700 border border-slate-700/80'
            }`}
            title="Buka mod tetingkap timbul ringkas untuk digandingkan dengan DDMS"
          >
            <AppWindow className="w-4 h-4" />
            <span className="hidden sm:inline">{isCompanionOpen ? 'Tetingkap Aktif' : 'Tetingkap Timbul DDMS'}</span>
          </button>

          <button
            onClick={onOpenGuide}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 border border-slate-700/80 transition"
            title="Panduan Penggunaan DDMS & MyGovUC"
          >
            <HelpCircle className="w-4 h-4 text-blue-400" />
            <span className="hidden sm:inline">Panduan</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-slate-950 border-t border-slate-800/80 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center gap-1 overflow-x-auto py-1 scrollbar-none">
          <button
            onClick={() => setActiveTab('extractor')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'extractor'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-900/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
            }`}
          >
            <Mail className="w-4 h-4 text-blue-300" />
            <span>1. Extrak E-Mel MyGovUC</span>
            {extractedCount > 0 && (
              <span className="ml-1 bg-amber-400 text-slate-950 font-bold px-1.5 py-0.2 rounded-full text-[10px]">
                {extractedCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('minit')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'minit'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-900/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
            }`}
          >
            <FileText className="w-4 h-4 text-amber-300" />
            <span>2. Penjana Minit Tindakan</span>
          </button>

          <button
            onClick={() => setActiveTab('directory')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'directory'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-900/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
            }`}
          >
            <BookUser className="w-4 h-4 text-emerald-300" />
            <span>3. Buku Alamat Agensi</span>
          </button>

          <button
            onClick={() => setActiveTab('ddms-draft')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'ddms-draft'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-900/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4 text-indigo-300" />
            <span>4. Draf Penyerahan DDMS</span>
          </button>
        </div>
      </div>
    </header>
  );
};


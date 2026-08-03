import React from 'react';
import { X, CheckCircle2, Copy, Sparkles, AppWindow, Shield, ExternalLink } from 'lucide-react';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl my-8">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-600" />
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Panduan Penggunaan DDMS & MyGovUC 2.0 (KPKM)
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Workflow Steps */}
        <div className="space-y-4 text-xs">
          <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 space-y-1">
            <h4 className="font-bold text-blue-900 dark:text-blue-300 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">1</span>
              Salin E-Mel Daripada MyGovUC / Outlook
            </h4>
            <p className="text-slate-600 dark:text-slate-300 pl-7">
              Apabila anda menerima e-mel rasmi di MyGovUC atau Outlook, pilih & salin (Ctrl+C) keseluruhan teks atau bahagian header e-mel (Termasuk talian From, To, CC).
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-1">
            <h4 className="font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold">2</span>
              Ekstrak & Asingkan Alamat E-Mel
            </h4>
            <p className="text-slate-600 dark:text-slate-300 pl-7">
              Tampalkan ke dalam ruang <b>Pengekstrak E-Mel</b> aplikasi ini. Sistem akan mengekstrak e-mel secara automatik, membersihkan nama pegawai, dan mengasingkan senarai TO & CC mengikut agensi kerajaan (.gov.my).
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-1">
            <h4 className="font-bold text-amber-900 dark:text-amber-300 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-amber-600 text-white flex items-center justify-center text-[10px] font-bold">3</span>
              Pilih / Jana Minit Tindakan Rasmi
            </h4>
            <p className="text-slate-600 dark:text-slate-300 pl-7">
              Pilih templat Minit Tindakan piawai (Sediakan draf, Kelulusan, Arahan mesyuarat) atau gunakan <b>Penjana Minit AI Bahasa Pentadbiran</b> untuk membina minit rasmi dengan cepat.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 space-y-1">
            <h4 className="font-bold text-indigo-900 dark:text-indigo-300 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">4</span>
              Salin Format Sedia-DDMS & Tampal Ke Sistem
            </h4>
            <p className="text-slate-600 dark:text-slate-300 pl-7">
              Klik butang <b>"Salin Format DDMS (;)"</b>. Buka sistem DDMS 2.0 dan tampal (Ctrl+V) terus ke dalam borang penerima & minit tindakan tanpa menaip semula satu e-mel pun!
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900 text-white border border-slate-800 space-y-1.5">
            <h4 className="font-bold text-amber-300 flex items-center gap-2">
              <AppWindow className="w-4 h-4 text-amber-400" />
              Petua Hebat: Mod Tetingkap Timbul Sidekick
            </h4>
            <p className="text-slate-300">
              Aktifkan <b>Mod Tetingkap Timbul</b> di bahagian atas kanan. Anda boleh meletakkan tetingkap kecil ini di penjuru skrin bersebelahan dengan tetingkap DDMS anda untuk kerja salin & tampal secara bersebelahan (Side-by-side) dengan lebih pantas!
            </p>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg shadow transition"
          >
            Faham & Mula Menggunakan
          </button>
        </div>
      </div>
    </div>
  );
};

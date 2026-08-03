import React, { useState, useEffect } from 'react';
import {
  BookUser,
  Plus,
  Search,
  Trash2,
  Clipboard,
  Check,
  Building2,
  UserCheck,
  Send,
  Users,
  Upload,
  FileSpreadsheet,
  Download,
  FileText,
  Sparkles,
  X,
  CheckCircle2
} from 'lucide-react';
import { SavedContact } from '../types';
import { PRESET_CONTACTS } from '../data/presetTemplates';

interface ContactDirectoryProps {
  onAddRecipientsToDraft: (emails: string[], category: 'to' | 'cc') => void;
}

const guessAgencyFromEmail = (emailStr: string): string => {
  const domain = emailStr.split('@')[1]?.toLowerCase() || '';
  if (domain.includes('kpkm.gov.my') || domain.includes('mafi.gov.my')) return 'Kementerian Pertanian dan Keterjaminan Makanan (KPKM)';
  if (domain.includes('mof.gov.my')) return 'Kementerian Kewangan (MOF)';
  if (domain.includes('jpa.gov.my')) return 'Jabatan Perkhidmatan Awam (JPA)';
  if (domain.includes('pmo.gov.my')) return 'Jabatan Perdana Menteri (JPM)';
  if (domain.includes('mampu.gov.my') || domain.includes('jdn.gov.my')) return 'Jabatan Digital Negara (JDN)';
  if (domain.includes('kpm.gov.my') || domain.includes('moe.gov.my')) return 'Kementerian Pendidikan (KPM)';
  if (domain.includes('moh.gov.my')) return 'Kementerian Kesihatan (KKM)';
  if (domain.includes('kkr.gov.my')) return 'Kementerian Kerja Raya (KKR)';
  if (domain.includes('kbs.gov.my')) return 'Kementerian Belia dan Sukan (KBS)';
  if (domain.includes('mot.gov.my')) return 'Kementerian Pengangkutan (MOT)';
  if (domain.includes('miti.gov.my')) return 'Kementerian Pelaburan, Perdagangan dan Industri (MITI)';
  if (domain.includes('gov.my')) {
    const prefix = domain.split('.')[0].toUpperCase();
    return `Agensi Kerajaan (${prefix})`;
  }
  return 'Agensi / Swasta';
};

const parseCSVOrTextToContacts = (
  rawContent: string,
  defaultMinistry: string,
  defaultTag: string
): SavedContact[] => {
  const lines = rawContent.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (lines.length === 0) return [];

  const results: SavedContact[] = [];

  // Check if first line contains headers
  const headerLine = lines[0].toLowerCase();
  const isCSV = headerLine.includes(',') || headerLine.includes(';') || headerLine.includes('\t');

  if (isCSV && (headerLine.includes('email') || headerLine.includes('e-mail') || headerLine.includes('name') || headerLine.includes('nama'))) {
    const delimiter = headerLine.includes(',') ? ',' : headerLine.includes(';') ? ';' : '\t';
    const headers = headerLine.split(delimiter).map(h => h.replace(/^["']|["']$/g, '').trim());

    const emailIndex = headers.findIndex(h => h.includes('email') || h.includes('e-mail') || h.includes('alamat'));
    let nameIndex = headers.findIndex(h => h === 'name' || h === 'nama' || h.includes('given name') || h.includes('display name') || h.includes('first name'));
    if (nameIndex === -1) nameIndex = headers.findIndex(h => h.includes('name') || h.includes('nama'));

    const ministryIndex = headers.findIndex(h => h.includes('ministry') || h.includes('kementerian') || h.includes('organization') || h.includes('company'));
    const designationIndex = headers.findIndex(h => h.includes('title') || h.includes('jawatan') || h.includes('designation') || h.includes('job'));

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(delimiter).map(c => c.replace(/^["']|["']$/g, '').trim());
      const extractedEmail = emailIndex !== -1 ? cols[emailIndex] : cols.find(c => c.includes('@'));
      if (!extractedEmail || !extractedEmail.includes('@')) continue;

      const cleanEmail = extractedEmail.toLowerCase();
      let cleanName = nameIndex !== -1 && cols[nameIndex] ? cols[nameIndex] : '';
      if (!cleanName) {
        cleanName = cleanEmail.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      }

      const ministry = ministryIndex !== -1 && cols[ministryIndex] ? cols[ministryIndex] : guessAgencyFromEmail(cleanEmail);
      const designation = designationIndex !== -1 && cols[designationIndex] ? cols[designationIndex] : 'Pegawai';

      results.push({
        id: `bulk-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 5)}`,
        name: cleanName,
        email: cleanEmail,
        designation: designation,
        ministry: ministry || defaultMinistry,
        division: 'Import Pukal',
        groupTag: defaultTag || 'Gmail Import',
      });
    }
  } else {
    // Free text line-by-line parsing (extract emails & names via regex)
    const emailRegex = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;

    lines.forEach((line, index) => {
      const match = emailRegex.exec(line);
      if (match) {
        const cleanEmail = match[1].toLowerCase();
        let cleanName = '';
        if (line.includes('<') && line.includes('>')) {
          cleanName = line.split('<')[0].replace(/["']/g, '').trim();
        } else if (line.includes(cleanEmail)) {
          cleanName = line.replace(cleanEmail, '').replace(/[,;<>]/g, '').trim();
        }

        if (!cleanName) {
          cleanName = cleanEmail.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        }

        results.push({
          id: `bulk-text-${Date.now()}-${index}-${Math.random().toString(36).substring(2, 5)}`,
          name: cleanName,
          email: cleanEmail,
          designation: 'Pegawai Pentadbiran',
          ministry: guessAgencyFromEmail(cleanEmail) || defaultMinistry,
          division: 'Import Pukal',
          groupTag: defaultTag || 'Gmail Import',
        });
      }
    });
  }

  // Deduplicate by email
  const uniqueMap = new Map<string, SavedContact>();
  results.forEach(item => {
    if (!uniqueMap.has(item.email)) {
      uniqueMap.set(item.email, item);
    }
  });

  return Array.from(uniqueMap.values());
};

export const ContactDirectory: React.FC<ContactDirectoryProps> = ({
  onAddRecipientsToDraft,
}) => {
  const [contacts, setContacts] = useState<SavedContact[]>(PRESET_CONTACTS);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [copiedTag, setCopiedTag] = useState<string | null>(null);

  // Add Contact Single Modal State
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [designation, setDesignation] = useState<string>('');
  const [ministry, setMinistry] = useState<string>('Jabatan Perdana Menteri (JPM)');
  const [division, setDivision] = useState<string>('');
  const [groupTag, setGroupTag] = useState<string>('');

  // Bulk Import Modal State
  const [showBulkModal, setShowBulkModal] = useState<boolean>(false);
  const [bulkMode, setBulkMode] = useState<'file' | 'text'>('file');
  const [bulkRawText, setBulkRawText] = useState<string>('');
  const [bulkGroupTag, setBulkGroupTag] = useState<string>('Google Mail Contacts');
  const [bulkMinistry, setBulkMinistry] = useState<string>('Agensi Kerajaan');
  const [previewContacts, setPreviewContacts] = useState<SavedContact[]>([]);
  const [fileName, setFileName] = useState<string>('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('ddms_agency_contacts');
      if (saved) {
        const parsed: SavedContact[] = JSON.parse(saved);
        setContacts([...PRESET_CONTACTS, ...parsed]);
      }
    } catch (e) {
      console.error('Failed to load contacts', e);
    }
  }, []);

  const handleToggleSelect = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (select: boolean) => {
    if (select) {
      setSelectedIds(filteredContacts.map(c => c.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSaveContact = () => {
    if (!name.trim() || !email.trim()) return;

    const newContact: SavedContact = {
      id: `cnt-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      designation: designation.trim() || 'Pegawai Pentadbiran',
      ministry: ministry.trim() || 'Agensi Kerajaan',
      division: division.trim() || 'Pentadbiran',
      groupTag: groupTag.trim() || 'Am',
    };

    const updatedCustoms = [...contacts.filter(c => !PRESET_CONTACTS.some(p => p.id === c.id)), newContact];
    try {
      localStorage.setItem('ddms_agency_contacts', JSON.stringify(updatedCustoms));
    } catch (e) {
      console.error('Error saving contact', e);
    }

    setContacts([...PRESET_CONTACTS, ...updatedCustoms]);
    setShowAddModal(false);
    setName('');
    setEmail('');
    setDesignation('');
    setDivision('');
    setGroupTag('');
  };

  const handleDeleteContact = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = contacts.filter(c => c.id !== id);
    const updatedCustoms = updated.filter(c => !PRESET_CONTACTS.some(p => p.id === c.id));
    try {
      localStorage.setItem('ddms_agency_contacts', JSON.stringify(updatedCustoms));
    } catch (err) {
      console.error('Error deleting contact', err);
    }
    setContacts(updated);
    setSelectedIds(prev => prev.filter(i => i !== id));
  };

  const handleCopySelected = (format: 'ddms' | 'semicolon') => {
    const selectedContacts = contacts.filter(c => selectedIds.includes(c.id));
    if (selectedContacts.length === 0) return;

    let formatted = '';
    if (format === 'ddms') {
      formatted = selectedContacts.map(c => `${c.name} <${c.email}>`).join('; ');
    } else {
      formatted = selectedContacts.map(c => c.email).join('; ');
    }

    navigator.clipboard.writeText(formatted);
    setCopiedTag(format);
    setTimeout(() => setCopiedTag(null), 2000);
  };

  // Bulk File Upload Handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = event => {
      const content = event.target?.result as string;
      if (content) {
        const parsed = parseCSVOrTextToContacts(content, bulkMinistry, bulkGroupTag);
        setPreviewContacts(parsed);
      }
    };
    reader.readAsText(file);
  };

  // Bulk Text Paste Handler
  const handleTextChange = (text: string) => {
    setBulkRawText(text);
    if (text.trim()) {
      const parsed = parseCSVOrTextToContacts(text, bulkMinistry, bulkGroupTag);
      setPreviewContacts(parsed);
    } else {
      setPreviewContacts([]);
    }
  };

  // Save Bulk Import
  const handleSaveBulkImport = () => {
    if (previewContacts.length === 0) return;

    // Filter out existing emails to prevent duplicates
    const existingEmails = new Set(contacts.map(c => c.email.toLowerCase()));
    const newItems = previewContacts.filter(c => !existingEmails.has(c.email.toLowerCase()));

    const currentCustoms = contacts.filter(c => !PRESET_CONTACTS.some(p => p.id === c.id));
    const updatedCustoms = [...currentCustoms, ...newItems];

    try {
      localStorage.setItem('ddms_agency_contacts', JSON.stringify(updatedCustoms));
    } catch (e) {
      console.error('Failed to save bulk contacts', e);
    }

    setContacts([...PRESET_CONTACTS, ...updatedCustoms]);
    setShowBulkModal(false);
    setPreviewContacts([]);
    setBulkRawText('');
    setFileName('');
  };

  // Download Sample CSV
  const handleDownloadSampleCSV = () => {
    const csvContent = `Name,Email,Ministry,Designation,Group
Mohd Hafiz,hafiz@mof.gov.my,Kementerian Kewangan MOF,Penolong Pengarah,Ahli Projek
Siti Khasanah,siti@jpa.gov.my,Jabatan Perkhidmatan Awam JPA,Pegawai Tadbir,Urusetia
Dr Ramli,ramli@moh.gov.my,Kementerian Kesihatan KKM,Pakar Perubatan,Kesihatan`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Template_Kontak_DDMS.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredContacts = contacts.filter(c => {
    const q = searchQuery.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      (c.ministry && c.ministry.toLowerCase().includes(q)) ||
      (c.division && c.division.toLowerCase().includes(q)) ||
      (c.groupTag && c.groupTag.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 text-white rounded-xl p-5 shadow-sm border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-emerald-600 text-white font-bold text-xs px-2.5 py-0.5 rounded uppercase">
              Direktori Pegawai & Agensi
            </span>
            <span className="text-xs text-emerald-300 font-medium">Buku Alamat DDMS</span>
          </div>
          <h2 className="text-lg font-bold">Buku Alamat & Kumpulan E-Mel Agensi Kerajaan</h2>
          <p className="text-xs text-slate-300">
            Simpan senarai e-mel pegawai kerap dihubungi mengikut Bahagian dan Kementerian. Muat naik fail CSV Google Contacts atau tampal senarai e-mel secara pukal sekali gus!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => setShowBulkModal(true)}
            className="px-3.5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold rounded-lg shadow-md transition flex items-center gap-1.5"
          >
            <Upload className="w-4 h-4 text-amber-300" />
            <span>Import Pukal (CSV / Gmail)</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Pegawai</span>
          </button>
        </div>
      </div>

      {/* Search Bar & Action Strip */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Cari pegawai, e-mel, atau kementerian..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
            <span className="text-xs text-slate-500 font-medium">
              {selectedIds.length} dipilih daripada {filteredContacts.length}
            </span>

            <button
              onClick={() => handleCopySelected('ddms')}
              disabled={selectedIds.length === 0}
              className="px-2.5 py-1.5 bg-blue-700 hover:bg-blue-600 text-white text-xs font-semibold rounded-lg transition flex items-center gap-1 disabled:opacity-40"
            >
              {copiedTag === 'ddms' ? <Check className="w-3.5 h-3.5 text-amber-300" /> : <Clipboard className="w-3.5 h-3.5" />}
              <span>Salin Format DDMS (;)</span>
            </button>

            <button
              onClick={() => {
                const selectedEmails = contacts
                  .filter(c => selectedIds.includes(c.id))
                  .map(c => c.email);
                onAddRecipientsToDraft(selectedEmails, 'to');
              }}
              disabled={selectedIds.length === 0}
              className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg transition flex items-center gap-1 disabled:opacity-40"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Tambah ke Draf DDMS (TO)</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500">
          <button
            onClick={() => handleSelectAll(true)}
            className="text-blue-600 hover:underline font-medium"
          >
            Pilih Semua
          </button>
          <span>|</span>
          <button
            onClick={() => handleSelectAll(false)}
            className="text-slate-500 hover:underline font-medium"
          >
            Batal Pilihan
          </button>
        </div>
      </div>

      {/* Contact Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredContacts.map(c => {
          const isSelected = selectedIds.includes(c.id);
          const isPreset = PRESET_CONTACTS.some(p => p.id === c.id);

          return (
            <div
              key={c.id}
              onClick={() => handleToggleSelect(c.id)}
              className={`p-4 rounded-xl border cursor-pointer transition relative space-y-2 ${
                isSelected
                  ? 'bg-blue-50/90 dark:bg-blue-950/40 border-blue-500 shadow-sm ring-1 ring-blue-400'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => {}}
                    className="w-4 h-4 text-blue-600 rounded border-slate-300 cursor-pointer"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {c.name}
                    </h4>
                    <p className="text-[11px] text-blue-600 dark:text-blue-400 font-medium">
                      {c.designation}
                    </p>
                  </div>
                </div>

                {!isPreset && (
                  <button
                    onClick={e => handleDeleteContact(c.id, e)}
                    className="p-1 text-slate-400 hover:text-red-500 transition"
                    title="Padam Kontak"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="space-y-1 text-[11px] text-slate-600 dark:text-slate-400 pt-1">
                <div className="font-mono text-slate-800 dark:text-slate-200 truncate">
                  {c.email}
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded text-[10px] font-semibold border border-slate-200 dark:border-slate-700">
                    {c.ministry}
                  </span>
                  {c.groupTag && (
                    <span className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 px-1.5 py-0.2 rounded text-[10px] font-bold">
                      {c.groupTag}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bulk Import Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Import Kontak Secara Pukal (Google Mail / CSV / Text)
                </h3>
              </div>
              <button
                onClick={() => setShowBulkModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Import Method Tabs */}
            <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs font-semibold">
              <button
                onClick={() => setBulkMode('file')}
                className={`pb-2.5 px-4 flex items-center gap-2 border-b-2 transition ${
                  bulkMode === 'file'
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400 font-bold'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileSpreadsheet className="w-4 h-4" />
                Muat Naik Fail CSV (Google Contacts / Outlook)
              </button>
              <button
                onClick={() => setBulkMode('text')}
                className={`pb-2.5 px-4 flex items-center gap-2 border-b-2 transition ${
                  bulkMode === 'text'
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400 font-bold'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileText className="w-4 h-4" />
                Tampal Teks Senarai E-Mel Pukal
              </button>
            </div>

            {/* Bulk Settings */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Tag Kumpulan Pukal (E.g. AJK Projek)
                </label>
                <input
                  type="text"
                  value={bulkGroupTag}
                  onChange={e => setBulkGroupTag(e.target.value)}
                  placeholder="Contoh: Gmail Import"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Kementerian / Agensi Sandaran
                </label>
                <input
                  type="text"
                  value={bulkMinistry}
                  onChange={e => setBulkMinistry(e.target.value)}
                  placeholder="Agensi Kerajaan"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Mode 1: File Upload */}
            {bulkMode === 'file' && (
              <div className="space-y-3 text-xs">
                <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-6 text-center space-y-2 bg-slate-50/50 dark:bg-slate-950/50 hover:bg-blue-50/30 transition">
                  <FileSpreadsheet className="w-8 h-8 text-blue-600 mx-auto" />
                  <div>
                    <label className="font-bold text-blue-600 hover:underline cursor-pointer">
                      <span>Pilih fail CSV dari komputer anda</span>
                      <input
                        type="file"
                        accept=".csv,.txt"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Menyokong eksport CSV dari Google Contacts, Outlook, atau fail berformat `Name, Email`.
                    </p>
                  </div>
                  {fileName && (
                    <span className="inline-block bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 font-mono px-2.5 py-0.5 rounded font-bold text-[11px]">
                      {fileName}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">Perlukan contoh format fail?</span>
                  <button
                    onClick={handleDownloadSampleCSV}
                    className="text-blue-600 hover:underline font-bold flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Muat Turun Template CSV Contoh
                  </button>
                </div>
              </div>
            )}

            {/* Mode 2: Text Area Paste */}
            {bulkMode === 'text' && (
              <div className="space-y-2 text-xs">
                <label className="block font-bold text-slate-700 dark:text-slate-300">
                  Tampal Senarai E-Mel / Kontak (Ctrl+V)
                </label>
                <textarea
                  value={bulkRawText}
                  onChange={e => handleTextChange(e.target.value)}
                  placeholder={`Tampalkan senarai e-mel atau nama di sini...\n\nContoh:\nAhmad Zulkifli <zulkifli@mof.gov.my>\nsiti.nor@jpa.gov.my, penolong_dir@mampu.gov.my\nHafiz <hafiz@pmo.gov.my>`}
                  rows={6}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 p-3 bg-slate-50 dark:bg-slate-950 font-mono text-slate-900 dark:text-white"
                />
              </div>
            )}

            {/* Preview Section */}
            {previewContacts.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-slate-100">
                  <span className="flex items-center gap-1.5 text-emerald-600">
                    <CheckCircle2 className="w-4 h-4" />
                    {previewContacts.length} Kontak Telah Dikesan & Bersedia Diimport
                  </span>
                </div>

                <div className="max-h-48 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {previewContacts.map((c, idx) => (
                    <div key={idx} className="p-2.5 flex items-center justify-between bg-white dark:bg-slate-900">
                      <div>
                        <span className="font-bold text-slate-900 dark:text-slate-100">{c.name}</span>
                        <span className="ml-2 font-mono text-slate-500 text-[11px]">&lt;{c.email}&gt;</span>
                      </div>
                      <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded font-semibold">
                        {c.ministry}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setShowBulkModal(false)}
                className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-300"
              >
                Batal
              </button>
              <button
                onClick={handleSaveBulkImport}
                disabled={previewContacts.length === 0}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-md disabled:opacity-40 flex items-center gap-1.5"
              >
                <Upload className="w-4 h-4" />
                <span>Simpan {previewContacts.length} Kontak Ke Buku Alamat</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Contact Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-600" />
              Tambah Pegawai / Agensi Baharu
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Nama Pegawai / Unit *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Contoh: Mohd Hafiz bin Ali"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  E-Mel Rasmi *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Contoh: hafiz.ali@mof.gov.my"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                    Jawatan / Gelaran
                  </label>
                  <input
                    type="text"
                    value={designation}
                    onChange={e => setDesignation(e.target.value)}
                    placeholder="PTD / Penolong Pengarah"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                    Kumpulan Tag
                  </label>
                  <input
                    type="text"
                    value={groupTag}
                    onChange={e => setGroupTag(e.target.value)}
                    placeholder="Contoh: AJK DDMS"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Kementerian / Jabatan
                </label>
                <input
                  type="text"
                  value={ministry}
                  onChange={e => setMinistry(e.target.value)}
                  placeholder="Kementerian Kewangan (MOF)"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-medium hover:bg-slate-300"
              >
                Batal
              </button>
              <button
                onClick={handleSaveContact}
                disabled={!name.trim() || !email.trim()}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-500 disabled:opacity-40"
              >
                Simpan Pegawai
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


import React, { useState, useEffect } from 'react';
import {
  FileText,
  Sparkles,
  Clipboard,
  Check,
  Plus,
  Trash2,
  Bookmark,
  Send,
  Layers,
  HelpCircle,
  FileCheck
} from 'lucide-react';
import { MinitTemplate } from '../types';
import { PRESET_MINIT_TEMPLATES } from '../data/presetTemplates';

interface MinitGeneratorProps {
  onSendMinitToDDMS: (minitText: string) => void;
  detectedSubject?: string;
}

export const MinitGenerator: React.FC<MinitGeneratorProps> = ({
  onSendMinitToDDMS,
  detectedSubject,
}) => {
  const [templates, setTemplates] = useState<MinitTemplate[]>(PRESET_MINIT_TEMPLATES);
  const [selectedTemplate, setSelectedTemplate] = useState<MinitTemplate>(PRESET_MINIT_TEMPLATES[0]);
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});
  const [customText, setCustomText] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('semua');

  // AI Prompt State
  const [aiPrompt, setAiPrompt] = useState<string>(detectedSubject || '');
  const [aiDept, setAiDept] = useState<string>('Bahagian Pentadbiran');
  const [isAiGenerating, setIsAiGenerating] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // New Custom Template Form
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newCategory, setNewCategory] = useState<MinitTemplate['category']>('Tindakan');
  const [newBody, setNewBody] = useState<string>('');

  // Load custom saved templates from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('ddms_custom_minit_templates');
      if (saved) {
        const parsed: MinitTemplate[] = JSON.parse(saved);
        setTemplates([...PRESET_MINIT_TEMPLATES, ...parsed]);
      }
    } catch (e) {
      console.error('Failed to load custom templates', e);
    }
  }, []);

  // Update compiled text whenever template or variables change
  useEffect(() => {
    if (!selectedTemplate) return;

    let result = selectedTemplate.text;
    selectedTemplate.variables.forEach(v => {
      const val = variableValues[v] || `{${v}}`;
      result = result.replace(new RegExp(`\\{${v}\\}`, 'g'), val);
    });
    setCustomText(result);
  }, [selectedTemplate, variableValues]);

  const handleSelectTemplate = (tmpl: MinitTemplate) => {
    setSelectedTemplate(tmpl);
    setVariableValues({});
  };

  const handleVariableChange = (varName: string, value: string) => {
    setVariableValues(prev => ({ ...prev, [varName]: value }));
  };

  const handleCopyText = () => {
    if (!customText) return;
    navigator.clipboard.writeText(customText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveNewTemplate = () => {
    if (!newTitle.trim() || !newBody.trim()) return;

    // Detect variables in body e.g. {Tarikh}
    const matches = newBody.match(/\{([^}]+)\}/g) || [];
    const vars: string[] = Array.from(new Set(matches.map(m => m.replace(/[{}]/g, ''))));

    const newTmpl: MinitTemplate = {
      id: `custom-${Date.now()}`,
      title: newTitle.trim(),
      category: newCategory,
      text: newBody.trim(),
      variables: vars,
      isCustom: true,
      description: 'Templat khas pengguna',
    };

    const updatedCustoms = [...templates.filter(t => t.isCustom), newTmpl];
    try {
      localStorage.setItem('ddms_custom_minit_templates', JSON.stringify(updatedCustoms));
    } catch (e) {
      console.error('Error saving template', e);
    }

    setTemplates([...PRESET_MINIT_TEMPLATES, ...updatedCustoms]);
    setSelectedTemplate(newTmpl);
    setShowAddModal(false);
    setNewTitle('');
    setNewBody('');
  };

  const handleDeleteCustomTemplate = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = templates.filter(t => t.id !== id);
    const updatedCustoms = updated.filter(t => t.isCustom);
    try {
      localStorage.setItem('ddms_custom_minit_templates', JSON.stringify(updatedCustoms));
    } catch (err) {
      console.error('Error deleting template', err);
    }
    setTemplates(updated);
    if (selectedTemplate.id === id) {
      setSelectedTemplate(PRESET_MINIT_TEMPLATES[0]);
    }
  };

  // Generate Minit via AI Endpoint
  const handleAiGenerateMinit = async () => {
    if (!aiPrompt.trim()) return;
    setIsAiGenerating(true);
    setAiError(null);

    try {
      const res = await fetch('/api/gemini/generate-minit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailContent: aiPrompt,
          department: aiDept,
          instructionType: 'Minit Tindakan & Arahan Rasmi',
        }),
      });

      const data = await res.json();
      if (data.result) {
        setCustomText(data.result);
      } else if (data.error) {
        setAiError(data.error);
      }
    } catch (err: any) {
      setAiError('Gagal menjana minit. Sila pastikan pelayan aktif.');
    } finally {
      setIsAiGenerating(false);
    }
  };

  const categories = ['semua', 'Tindakan', 'Arahan', 'Kelulusan', 'Makluman', 'Mesyuarat', 'Khusus'];

  const filteredTemplates = templates.filter(t => {
    if (activeCategoryFilter === 'semua') return true;
    return t.category === activeCategoryFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header Description */}
      <div className="bg-slate-900 text-white rounded-xl p-5 shadow-sm border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-amber-500 text-slate-950 font-bold text-xs px-2.5 py-0.5 rounded uppercase">
              Standard Pentadbiran Kerajaan
            </span>
            <span className="text-xs text-amber-300 font-medium">Laras Bahasa Rasmi</span>
          </div>
          <h2 className="text-lg font-bold">Penjana Minit Tindakan / Arahan DDMS</h2>
          <p className="text-xs text-slate-300">
            Hasilkan nota minit tindakan harian tanpa perlu menaip semula dari awal. Gunakan templat piawai atau jana secara automatik menggunakan AI Bahasa Pentadbiran.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg shadow transition flex items-center gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Templat Saya</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Template Selection & Variable Inputs */}
        <div className="lg:col-span-5 space-y-4">
          {/* Category Filter */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none text-xs">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg font-semibold capitalize whitespace-nowrap transition ${
                  activeCategoryFilter === cat
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Template Cards List */}
          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {filteredTemplates.map(tmpl => {
              const isSelected = selectedTemplate?.id === tmpl.id;
              return (
                <div
                  key={tmpl.id}
                  onClick={() => handleSelectTemplate(tmpl)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition relative ${
                    isSelected
                      ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-500 shadow-sm ring-1 ring-blue-400'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <FileText className={`w-3.5 h-3.5 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                      {tmpl.title}
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {tmpl.category}
                      </span>
                      {tmpl.isCustom && (
                        <button
                          onClick={e => handleDeleteCustomTemplate(tmpl.id, e)}
                          className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-950 rounded transition"
                          title="Padam Templat Ini"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {tmpl.text}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Variable Fillers if selected template has placeholders */}
          {selectedTemplate && selectedTemplate.variables.length > 0 && (
            <div className="bg-amber-50/80 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 rounded-xl p-4 space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                <Bookmark className="w-4 h-4 text-amber-600" />
                Isi Pembolehubah Templat ({selectedTemplate.variables.length})
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {selectedTemplate.variables.map(varName => (
                  <div key={varName} className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      {varName}
                    </label>
                    <input
                      type="text"
                      value={variableValues[varName] || ''}
                      onChange={e => handleVariableChange(varName, e.target.value)}
                      placeholder={`Isi ${varName}...`}
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Compiled Minit Result & AI Generator */}
        <div className="lg:col-span-7 space-y-5">
          {/* Final Compiled Note Display */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <FileCheck className="w-4 h-4 text-emerald-600" />
                Minit Tindakan Hasil (Sedia Disalin ke DDMS)
              </label>
              <span className="text-[11px] text-slate-400">
                {customText.length} aksara
              </span>
            </div>

            <textarea
              value={customText}
              onChange={e => setCustomText(e.target.value)}
              rows={7}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3.5 text-xs sm:text-sm font-sans text-slate-900 dark:text-slate-100 leading-relaxed focus:ring-2 focus:ring-blue-600 focus:outline-none shadow-inner"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                onClick={handleCopyText}
                disabled={!customText.trim()}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow transition flex items-center gap-1.5 disabled:opacity-40"
              >
                {copied ? <Check className="w-4 h-4 text-amber-300" /> : <Clipboard className="w-4 h-4" />}
                <span>{copied ? 'Telah Disalin!' : 'Salin Minit ke Clipboard'}</span>
              </button>

              <button
                onClick={() => onSendMinitToDDMS(customText)}
                disabled={!customText.trim()}
                className="px-4 py-2 bg-blue-700 hover:bg-blue-600 text-white text-xs font-bold rounded-lg shadow transition flex items-center gap-1.5 disabled:opacity-40"
              >
                <Send className="w-4 h-4" />
                <span>Hantar ke Draf DDMS</span>
              </button>
            </div>
          </div>

          {/* AI Smart Minit Generator Assistant */}
          <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white border border-indigo-950 rounded-xl p-4 shadow-md space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                <h3 className="text-xs font-bold text-amber-200 uppercase tracking-wider">
                  Penjana Minit Pintar AI (Bahasa Pentadbiran)
                </h3>
              </div>
              <span className="text-[10px] bg-indigo-900 text-indigo-200 px-2 py-0.5 rounded border border-indigo-700 font-medium">
                Gemini 3.6 Flash
              </span>
            </div>

            <p className="text-xs text-slate-300">
              Masukkan ringkasan e-mel atau perkara utama. AI akan menjana minit tindakan rasmi lengkap dengan frasa pentadbiran awam yang sesuai.
            </p>

            <div className="space-y-2">
              <textarea
                value={aiPrompt}
                onChange={e => setAiPrompt(e.target.value)}
                placeholder="Contoh: E-mel daripada JPA berkenaan permohonan kelulusan perjawatan baharu untuk Unit ICT..."
                rows={3}
                className="w-full rounded-lg border border-indigo-900 bg-slate-950/80 p-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-amber-400 focus:outline-none"
              />

              <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
                <input
                  type="text"
                  value={aiDept}
                  onChange={e => setAiDept(e.target.value)}
                  placeholder="Nama Bahagian / Kementerian"
                  className="w-full sm:w-1/2 px-2.5 py-1.5 text-xs rounded-lg border border-indigo-900 bg-slate-950 text-slate-200 focus:outline-none"
                />

                <button
                  onClick={handleAiGenerateMinit}
                  disabled={isAiGenerating || !aiPrompt.trim()}
                  className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-bold rounded-lg shadow transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isAiGenerating ? 'AI Sedang Menjana...' : 'Jana Minit Rasmi AI'}</span>
                </button>
              </div>

              {aiError && (
                <p className="text-xs text-red-300 bg-red-950/50 p-2 rounded border border-red-900">
                  {aiError}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Custom Template Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Plus className="w-5 h-5 text-blue-600" />
              Bina Templat Minit Khas Bahagian
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Tajuk Templat
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="Contoh: Minit Permohonan Kelulusan Cukai"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Kategori Minit
                </label>
                <select
                  value={newCategory}
                  onChange={e => setNewCategory(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                >
                  <option value="Tindakan">Tindakan</option>
                  <option value="Arahan">Arahan</option>
                  <option value="Kelulusan">Kelulusan</option>
                  <option value="Makluman">Makluman</option>
                  <option value="Mesyuarat">Mesyuarat</option>
                  <option value="Khusus">Khusus</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Teks Minit (Gunakan kurungan cacing e.g. {'{Tarikh}'} untuk pembolehubah)
                </label>
                <textarea
                  value={newBody}
                  onChange={e => setNewBody(e.target.value)}
                  rows={4}
                  placeholder="YBhg. Datuk, Sila semak draf sebelum {Tarikh}..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-mono"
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
                onClick={handleSaveNewTemplate}
                disabled={!newTitle.trim() || !newBody.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-500 disabled:opacity-40"
              >
                Simpan Templat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

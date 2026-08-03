import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { EmailExtractor } from './components/EmailExtractor';
import { MinitGenerator } from './components/MinitGenerator';
import { ContactDirectory } from './components/ContactDirectory';
import { DDMSFormBuilder } from './components/DDMSFormBuilder';
import { CompanionWidget } from './components/CompanionWidget';
import { GuideModal } from './components/GuideModal';
import { ActiveTab, EmailParseResult, DDMSDraft } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('extractor');
  const [isCompanionOpen, setIsCompanionOpen] = useState<boolean>(false);
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);

  // Global State for Email Parser & DDMS Draft
  const [parseResult, setParseResult] = useState<EmailParseResult>({
    allEmails: [],
    toEmails: [],
    ccEmails: [],
    bccEmails: [],
    rawText: '',
  });

  const [ddmsDraft, setDdmsDraft] = useState<DDMSDraft>({
    subject: '',
    fileRefNo: '',
    urgency: 'Biasa',
    confidentiality: 'Terbuka',
    recipientsTo: [],
    recipientsCc: [],
    minitTindakan: '',
    attachmentNames: [],
    notes: '',
    updatedAt: new Date().toISOString(),
  });

  // Handlers to send data between tabs
  const handleSendToDDMSDraft = (toEmails: string[], ccEmails: string[], subject?: string) => {
    setDdmsDraft(prev => ({
      ...prev,
      recipientsTo: Array.from(new Set([...prev.recipientsTo, ...toEmails])),
      recipientsCc: Array.from(new Set([...prev.recipientsCc, ...ccEmails])),
      subject: subject || prev.subject,
    }));
    setActiveTab('ddms-draft');
  };

  const handleSendMinitToDDMS = (minitText: string) => {
    setDdmsDraft(prev => ({
      ...prev,
      minitTindakan: minitText,
    }));
    setActiveTab('ddms-draft');
  };

  const handleAddRecipientsFromDirectory = (emails: string[], category: 'to' | 'cc') => {
    setDdmsDraft(prev => ({
      ...prev,
      [category === 'to' ? 'recipientsTo' : 'recipientsCc']: Array.from(
        new Set([...prev[category === 'to' ? 'recipientsTo' : 'recipientsCc'], ...emails])
      ),
    }));
    setActiveTab('ddms-draft');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors antialiased selection:bg-blue-600 selection:text-white">
      {/* Header & Main Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        extractedCount={parseResult.allEmails.length}
        isCompanionOpen={isCompanionOpen}
        setIsCompanionOpen={setIsCompanionOpen}
        onOpenGuide={() => setIsGuideOpen(true)}
      />

      {/* Main Content Area - Full Window Wallpaper Canvas Layout */}
      <main className="flex-1 w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-5">
        {activeTab === 'extractor' && (
          <EmailExtractor
            parseResult={parseResult}
            onUpdateParseResult={setParseResult}
            onSendToDDMSDraft={handleSendToDDMSDraft}
          />
        )}

        {activeTab === 'minit' && (
          <MinitGenerator
            onSendMinitToDDMS={handleSendMinitToDDMS}
            detectedSubject={parseResult.detectedSubject}
          />
        )}

        {activeTab === 'directory' && (
          <ContactDirectory
            onAddRecipientsToDraft={handleAddRecipientsFromDirectory}
          />
        )}

        {activeTab === 'ddms-draft' && (
          <DDMSFormBuilder
            draft={ddmsDraft}
            onUpdateDraft={setDdmsDraft}
          />
        )}
      </main>

      {/* Status Bar Footer matching Sleek Interface Specimen */}
      <footer className="bg-slate-900 border-t border-slate-800 px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row items-center justify-between text-[10px] font-medium text-slate-400 uppercase tracking-widest gap-2">
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <span>Connection: MyGovUC Official</span>
          <span className="hidden sm:inline">•</span>
          <span>Latency: 12ms</span>
          <span className="hidden sm:inline">•</span>
          <span className="text-slate-300">DDMS 2.0 Integration</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-emerald-400 font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Auto-Map Addresses: ON
          </span>
          <button onClick={() => setIsGuideOpen(true)} className="hover:text-amber-300 transition lowercase font-sans">
            Panduan
          </button>
          <span>Build v2.4.1-Gov</span>
        </div>
      </footer>

      {/* Floating Sidekick Companion Widget */}
      <CompanionWidget
        isOpen={isCompanionOpen}
        onClose={() => setIsCompanionOpen(false)}
        draft={ddmsDraft}
        parseResult={parseResult}
        onUpdateParseResult={setParseResult}
      />

      {/* Workflow Guide Modal */}
      <GuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />
    </div>
  );
}

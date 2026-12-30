import React, { useState } from 'react';
import {
  ShieldCheck,
  FileText,
  Lock,
  CalendarDays,
  CreditCard,
  Search,
  Check,
  Copy,
  ExternalLink,
  X,
  Sparkles,
  AlertCircle,
  HelpCircle,
  Mail,
  Phone,
} from 'lucide-react';
import {
  TERMS_OF_SERVICE,
  PRIVACY_POLICY,
  GOOGLE_USER_DATA_DISCLOSURE,
  LICENSE_TERMS,
  LegalDocument,
} from '../data/legalTerms';
import { sound } from '../utils/soundEffects';
import { APP_CONTACT } from '../types';

export type LegalTabType = 'terms' | 'privacy' | 'google-disclosure' | 'license';

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: LegalTabType;
  onAccept?: () => void;
  showAcceptButton?: boolean;
}

export const LegalModal: React.FC<LegalModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'terms',
  onAccept,
  showAcceptButton = false,
}) => {
  const [activeTab, setActiveTab] = useState<LegalTabType>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);

  // Sync initialTab when modal opens
  React.useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const documents: Record<LegalTabType, LegalDocument> = {
    terms: TERMS_OF_SERVICE,
    privacy: PRIVACY_POLICY,
    'google-disclosure': GOOGLE_USER_DATA_DISCLOSURE,
    license: LICENSE_TERMS,
  };

  const currentDoc = documents[activeTab] || TERMS_OF_SERVICE;

  const filteredSections = currentDoc.sections.filter((sec) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      sec.title.toLowerCase().includes(q) ||
      sec.content.some((p) => p.toLowerCase().includes(q))
    );
  });

  const handleCopyText = () => {
    sound.play('uiClick');
    const fullText = `${currentDoc.title}\n${currentDoc.subtitle}\nLast Updated: ${currentDoc.lastUpdated} | Version: ${currentDoc.version}\n\n${currentDoc.summary}\n\n` +
      currentDoc.sections
        .map((sec) => `${sec.title}\n${sec.content.join('\n\n')}`)
        .join('\n\n');
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const tabs: Array<{ id: LegalTabType; label: string; icon: any }> = [
    { id: 'terms', label: 'Terms & Conditions', icon: FileText },
    { id: 'privacy', label: 'Privacy Policy', icon: Lock },
    { id: 'google-disclosure', label: 'Google API Policy', icon: CalendarDays },
    { id: 'license', label: 'Paid License & Refunds', icon: CreditCard },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/85 backdrop-blur-md animate-fadein">
      <div className="system-panel w-full max-w-3xl h-[92vh] max-h-[820px] flex flex-col bg-slate-950/95 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-white relative">
        
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/80 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="system-tag text-[9px] py-0.5 px-2">LEGAL PROTOCOL & COMPLIANCE</span>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                  Google Verified Standards
                </span>
              </div>
              <h2 className="font-display text-lg font-bold text-white tracking-wide">
                DARTH // SYSTEM Legal & Privacy Center
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyText}
              title="Copy current document text"
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-mono flex items-center gap-1.5 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800/80 bg-slate-900/40 px-3 overflow-x-auto shrink-0 scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  sound.play('uiClick');
                  setActiveTab(tab.id);
                  setSearchQuery('');
                }}
                className={`py-3 px-3.5 text-xs font-mono font-medium flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
                  isActive
                    ? 'text-indigo-400 border-indigo-500 bg-indigo-500/10'
                    : 'text-slate-400 border-transparent hover:text-slate-200 hover:bg-slate-900/40'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Document Sub-Header & Search Bar */}
        <div className="px-5 py-3 border-b border-slate-800/70 bg-slate-950/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
              <span>Updated: <strong className="text-slate-300">{currentDoc.lastUpdated}</strong></span>
              <span>•</span>
              <span>Version: <strong className="text-slate-300">{currentDoc.version}</strong></span>
            </div>
            <h3 className="text-sm font-bold text-white font-display mt-0.5">
              {currentDoc.title}
            </h3>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search in document..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900/90 border border-slate-800 focus:border-indigo-500 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white text-xs"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Document Content Reader */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 text-slate-300 text-xs sm:text-sm leading-relaxed">
          {/* Executive Summary Box */}
          <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/25 text-indigo-200 text-xs font-mono leading-relaxed flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-amber-300 uppercase tracking-wider block mb-1">
                Executive Notice & Summary:
              </span>
              {currentDoc.summary}
            </div>
          </div>

          {/* Quick Notice for Google Scopes if on Google tab */}
          {activeTab === 'google-disclosure' && (
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs space-y-2">
              <div className="font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Google API Services User Data Policy Compliance Statement</span>
              </div>
              <p className="text-slate-400 text-xs">
                DARTH SYSTEM’s use and transfer of information received from Google APIs to any other application strictly adheres to the{' '}
                <a
                  href="https://developers.google.com/terms/api-services-user-data-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-400 hover:underline inline-flex items-center gap-1 font-mono"
                >
                  Google API Services User Data Policy
                  <ExternalLink className="w-3 h-3 inline" />
                </a>
                , including the Limited Use requirements.
              </p>
            </div>
          )}

          {filteredSections.length === 0 ? (
            <div className="text-center py-12 text-slate-500 font-mono text-xs">
              No matching sections found for "{searchQuery}". Try a different search term.
            </div>
          ) : (
            filteredSections.map((section) => (
              <div
                key={section.id}
                className="space-y-2.5 pb-4 border-b border-slate-800/60 last:border-0"
              >
                <h4 className="font-display font-bold text-sm sm:text-base text-white tracking-wide flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  {section.title}
                </h4>
                <div className="space-y-2 pl-3.5">
                  {section.content.map((paragraph, pIdx) => (
                    <p key={pIdx} className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            ))
          )}

          {/* Direct Support & Verification Details */}
          <div className="mt-8 p-4 rounded-xl bg-slate-900/90 border border-slate-800/80 space-y-2 text-xs font-mono text-slate-400">
            <div className="font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-indigo-400" />
              <span>Official System Contacts & Escalation</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-400 pt-1">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-500" />
                <span>Primary: {APP_CONTACT.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-500" />
                <span>Security: darth.thechnologies2@gmail.com</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-500" />
                <span>Phone / M-Pesa: {APP_CONTACT.phoneFormatted}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Project Owner: Darth Plageius</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-800 bg-slate-900/90 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] font-mono text-slate-400 text-center sm:text-left">
            By accessing DARTH SYSTEM, you agree to these Terms and Data Protections.
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {showAcceptButton && onAccept && (
              <button
                onClick={() => {
                  sound.play('questComplete');
                  onAccept();
                  onClose();
                }}
                className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-md shadow-indigo-600/30 transition-all"
              >
                <Check className="w-4 h-4" />
                <span>I Accept & Agree</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs font-bold uppercase tracking-wider transition-colors"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

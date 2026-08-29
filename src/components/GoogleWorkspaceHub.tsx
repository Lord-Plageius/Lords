import React, { useState, useEffect, useCallback } from 'react';
import {
  Calendar as CalendarIcon,
  Mail,
  RefreshCw,
  Plus,
  Send,
  Trash2,
  ExternalLink,
  Clock,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Search,
  User as UserIcon,
  ShieldCheck,
  Zap,
  ArrowRight,
  LogOut,
  X,
  FileText,
  Inbox,
  CalendarDays,
} from 'lucide-react';
import {
  signInWithGoogleWorkspace,
  getGoogleAccessToken,
  getCurrentGoogleUser,
  googleSignOut,
  subscribeToGoogleAuth,
} from '../services/googleAuth';
import {
  calendarService,
  gmailService,
  GoogleCalendarEvent,
  GmailMessageSummary,
  GmailMessageDetail,
  CreateEventPayload,
} from '../services/workspace';
import { UserProfile, Quest, HunterRank } from '../types';
import { sound } from '../utils/soundEffects';

interface GoogleWorkspaceHubProps {
  user: UserProfile | null;
  onUpdateUser?: (updates: Partial<UserProfile>) => void;
}

export const GoogleWorkspaceHub: React.FC<GoogleWorkspaceHubProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'calendar' | 'gmail'>('calendar');
  const [googleUser, setGoogleUser] = useState<any>(null);
  const [hasToken, setHasToken] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Calendar State
  const [events, setEvents] = useState<GoogleCalendarEvent[]>([]);
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [calendarError, setCalendarError] = useState<string | null>(null);
  const [createEventModalOpen, setCreateEventModalOpen] = useState(false);
  const [eventFormData, setEventFormData] = useState<CreateEventPayload>({
    summary: '',
    description: '',
    location: 'Hunter Headquarters',
    startTime: new Date(Date.now() + 30 * 60 * 1000).toISOString().slice(0, 16),
    endTime: new Date(Date.now() + 90 * 60 * 1000).toISOString().slice(0, 16),
    allDay: false,
  });

  // Gmail State
  const [messages, setMessages] = useState<GmailMessageSummary[]>([]);
  const [gmailLoading, setGmailLoading] = useState(false);
  const [gmailError, setGmailError] = useState<string | null>(null);
  const [gmailSearchQuery, setGmailSearchQuery] = useState('');
  const [selectedMessage, setSelectedMessage] = useState<GmailMessageDetail | null>(null);
  const [messageReadingLoading, setMessageReadingLoading] = useState(false);
  const [composeModalOpen, setComposeModalOpen] = useState(false);
  const [composeData, setComposeData] = useState({
    to: '',
    subject: '',
    body: '',
  });

  // Mandatory Workspace User Confirmation Dialogs
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    variant: 'danger' | 'primary';
    onConfirm: () => Promise<void>;
  }>({
    isOpen: false,
    title: '',
    description: '',
    confirmLabel: 'Confirm',
    variant: 'primary',
    onConfirm: async () => {},
  });
  const [actionLoading, setActionLoading] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(null), 4500);
  };

  // Listen to Google Auth Token
  useEffect(() => {
    const unsubscribe = subscribeToGoogleAuth((gUser, token) => {
      setGoogleUser(gUser);
      setHasToken(Boolean(token));
    });
    return () => unsubscribe();
  }, []);

  const loadCalendarEvents = useCallback(async () => {
    const token = await getGoogleAccessToken();
    if (!token) return;
    setCalendarLoading(true);
    setCalendarError(null);
    try {
      const items = await calendarService.listEvents({ maxResults: 30 });
      setEvents(items);
    } catch (err: any) {
      console.error('Failed to load calendar events', err);
      setCalendarError(err.message || 'Failed to fetch Google Calendar events.');
    } finally {
      setCalendarLoading(false);
    }
  }, []);

  const loadGmailMessages = useCallback(async (query: string = '') => {
    const token = await getGoogleAccessToken();
    if (!token) return;
    setGmailLoading(true);
    setGmailError(null);
    try {
      const list = await gmailService.listMessages({ q: query, maxResults: 20 });
      setMessages(list);
    } catch (err: any) {
      console.error('Failed to load emails', err);
      setGmailError(err.message || 'Failed to fetch Gmail messages.');
    } finally {
      setGmailLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasToken) {
      if (activeTab === 'calendar') {
        loadCalendarEvents();
      } else {
        loadGmailMessages(gmailSearchQuery);
      }
    }
  }, [hasToken, activeTab, loadCalendarEvents, loadGmailMessages, gmailSearchQuery]);

  const handleGoogleConnect = async () => {
    setIsAuthenticating(true);
    setAuthError(null);
    try {
      sound.play('uiClick');
      const res = await signInWithGoogleWorkspace();
      if (res) {
        setGoogleUser(res.user);
        setHasToken(true);
        sound.play('questComplete');
        showNotice('Successfully connected Google Workspace (Calendar & Gmail)!');
      }
    } catch (err: any) {
      console.error('Sign in failed:', err);
      setAuthError(err.message || 'Failed to authenticate with Google.');
      sound.play('penalty');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleGoogleDisconnect = async () => {
    setConfirmModal({
      isOpen: true,
      title: 'Disconnect Google Workspace?',
      description: 'You will need to sign in again to view or schedule Calendar events and access Gmail messages.',
      confirmLabel: 'Disconnect',
      variant: 'danger',
      onConfirm: async () => {
        await googleSignOut();
        setHasToken(false);
        setGoogleUser(null);
        setEvents([]);
        setMessages([]);
        showNotice('Disconnected from Google Workspace.');
      },
    });
  };

  // CALENDAR ACTIONS
  const handleCreateEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventFormData.summary.trim()) return;

    setActionLoading(true);
    try {
      await calendarService.createEvent({
        ...eventFormData,
        startTime: new Date(eventFormData.startTime).toISOString(),
        endTime: new Date(eventFormData.endTime).toISOString(),
      });
      sound.play('checkIn');
      setCreateEventModalOpen(false);
      setEventFormData({
        summary: '',
        description: '',
        location: 'Hunter Headquarters',
        startTime: new Date(Date.now() + 30 * 60 * 1000).toISOString().slice(0, 16),
        endTime: new Date(Date.now() + 90 * 60 * 1000).toISOString().slice(0, 16),
        allDay: false,
      });
      showNotice('Event successfully scheduled in Google Calendar!');
      loadCalendarEvents();
    } catch (err: any) {
      alert(`Failed to create event: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSyncTodayQuests = async () => {
    if (!user?.quests || user.quests.length === 0) {
      alert('No active quests found for today.');
      return;
    }

    const uncompletedQuests = user.quests.filter((q) => !q.done);
    if (uncompletedQuests.length === 0) {
      alert('All quests are completed for today!');
      return;
    }

    setConfirmModal({
      isOpen: true,
      title: `Sync ${uncompletedQuests.length} Quests to Google Calendar?`,
      description: `The System will create dedicated calendar focus blocks for your pending daily quests (${uncompletedQuests.map((q) => q.title).join(', ')}).`,
      confirmLabel: `Schedule ${uncompletedQuests.length} Events`,
      variant: 'primary',
      onConfirm: async () => {
        let syncedCount = 0;
        for (const quest of uncompletedQuests) {
          try {
            await calendarService.syncQuestToCalendar(quest);
            syncedCount++;
          } catch (e) {
            console.error('Failed to sync quest', quest.title, e);
          }
        }
        sound.play('levelUp');
        showNotice(`Successfully scheduled ${syncedCount} quest blocks in Google Calendar!`);
        loadCalendarEvents();
      },
    });
  };

  const handleScheduleFocusChamber = async () => {
    setConfirmModal({
      isOpen: true,
      title: 'Schedule 50-Minute Deep Focus Chamber?',
      description: 'The System will place a 50-minute high-focus deliberate practice block onto your primary Google Calendar starting in 5 minutes.',
      confirmLabel: 'Schedule Deep Focus Block',
      variant: 'primary',
      onConfirm: async () => {
        await calendarService.scheduleFocusSession(50, 'Deliberate Practice & Skill Chamber');
        sound.play('checkIn');
        showNotice('50-Minute Focus Chamber block created in Google Calendar!');
        loadCalendarEvents();
      },
    });
  };

  const handleDeleteCalendarEvent = (event: GoogleCalendarEvent) => {
    setConfirmModal({
      isOpen: true,
      title: `Delete Calendar Event?`,
      description: `Are you sure you want to delete "${event.summary}" from your Google Calendar? This action cannot be undone.`,
      confirmLabel: 'Delete Event',
      variant: 'danger',
      onConfirm: async () => {
        await calendarService.deleteEvent(event.id);
        sound.play('uiClick');
        showNotice('Event deleted from Google Calendar.');
        loadCalendarEvents();
      },
    });
  };

  // GMAIL ACTIONS
  const handleOpenMessage = async (msg: GmailMessageSummary) => {
    setMessageReadingLoading(true);
    try {
      const detail = await gmailService.getMessageDetails(msg.id);
      setSelectedMessage(detail);
    } catch (err: any) {
      alert(`Failed to load email content: ${err.message}`);
    } finally {
      setMessageReadingLoading(false);
    }
  };

  const handleSendEmailConfirmation = () => {
    if (!composeData.to || !composeData.subject) {
      alert('Please fill in both the recipient and subject fields.');
      return;
    }

    setConfirmModal({
      isOpen: true,
      title: 'Confirm Sending Email',
      description: `Send email to "${composeData.to}" with subject "${composeData.subject}" from your connected Gmail address (${googleUser?.email || user?.email})?`,
      confirmLabel: 'Send Email Now',
      variant: 'primary',
      onConfirm: async () => {
        await gmailService.sendEmail(composeData.to, composeData.subject, composeData.body);
        sound.play('questComplete');
        setComposeModalOpen(false);
        setComposeData({ to: '', subject: '', body: '' });
        showNotice('Email successfully sent via Gmail!');
      },
    });
  };

  const handleSendDailyHunterDigest = () => {
    const completedCount = user?.quests?.filter((q) => q.done).length || 0;
    const totalQuests = user?.quests?.length || 0;
    const activeSkill = user?.targetSkills?.[user.currentSkillIndex || 0] || user?.currentLearning || 'Mastery Discipline';

    const defaultDigestBody = `⚔️ DARTH // SYSTEM - HUNTER PERFORMANCE REPORT
Date: ${new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
Hunter: ${user?.name || 'Hunter'} (${user?.difficulty || 'E'}-Rank, Level ${user?.level || 1})
==================================================

📊 TELEMETRY & ATTRIBUTES
• Total Experience: ${user?.xp || 0} / ${user?.xpMax || 100} XP
• Gold Reserves: ${user?.gold || 0} Gold
• Vitality (HP): ${user?.hp?.current || 100} / ${user?.hp?.max || 100}
• Daily Check-In Streak: ${user?.loginStreak || 1} Days (Best: ${user?.bestStreak || 1} Days)
• Active 30-Day Skill Focus: ${activeSkill}

⚔️ QUEST COMPLETION STATUS
• Today's Quests Cleared: ${completedCount} / ${totalQuests}
${(user?.quests || []).map((q) => `  [${q.done ? 'COMPLETED' : 'PENDING'}] ${q.title} (+${q.xp} XP)`).join('\n')}

🔮 HUNTER STATEMENT
Every daily trial conquered builds permanent real-world competence and discipline.

Sent via DARTH // SYSTEM Google Workspace Integration.`;

    setComposeData({
      to: googleUser?.email || user?.email || '',
      subject: `[Hunter Report] ${user?.name || 'Hunter'} - Level ${user?.level || 1} Daily Performance Digest`,
      body: defaultDigestBody,
    });
    setComposeModalOpen(true);
  };

  const handleTrashEmail = (msg: GmailMessageSummary | GmailMessageDetail) => {
    setConfirmModal({
      isOpen: true,
      title: 'Move Email to Trash?',
      description: `Are you sure you want to move the email "${msg.subject}" to your Gmail Trash?`,
      confirmLabel: 'Move to Trash',
      variant: 'danger',
      onConfirm: async () => {
        await gmailService.trashMessage(msg.id);
        sound.play('uiClick');
        setSelectedMessage(null);
        showNotice('Email moved to Gmail Trash.');
        loadGmailMessages(gmailSearchQuery);
      },
    });
  };

  return (
    <div className="space-y-6 animate-fadein">
      {/* Toast Notice */}
      {statusNotice && (
        <div className="p-3.5 rounded-xl bg-indigo-500/15 border border-indigo-500/40 text-indigo-200 text-xs font-mono flex items-center justify-between shadow-lg shadow-indigo-950/50">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{statusNotice}</span>
          </div>
          <button onClick={() => setStatusNotice(null)} className="text-slate-400 hover:text-white">
            ✕
          </button>
        </div>
      )}

      {/* Main Header / Status Banner */}
      <div className="system-panel p-6 sm:p-7 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="system-tag text-[10px]">REAL-TIME GOOGLE WORKSPACE PROTOCOL</span>
              {hasToken ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-mono">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  AUTHENTICATED & CONNECTED
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[11px] font-mono">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  AUTH REQUIRED
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-black text-white tracking-tight flex items-center gap-3">
              Google Workspace Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Connect your Google account to synchronize your real-world Google Calendar events, schedule focus blocks for daily quests, and coordinate hunter communications directly via Gmail with user permission.
            </p>
          </div>

          {/* Connect / User Info Section */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            {!hasToken ? (
              <div className="flex flex-col gap-2">
                {/* Official styled Google Sign in Button */}
                <button
                  type="button"
                  onClick={handleGoogleConnect}
                  disabled={isAuthenticating}
                  className="flex items-center justify-center gap-3 py-3 px-6 rounded-xl bg-white text-slate-900 font-semibold text-xs tracking-wide hover:bg-slate-100 active:scale-[0.99] transition-all shadow-lg shadow-white/10 disabled:opacity-50"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.16 0 9.99 0 12s.45 3.84 1.25 5.42l4.03-3.15z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                    />
                  </svg>
                  {isAuthenticating ? 'Connecting to Google...' : 'Sign in with Google'}
                </button>
                <span className="text-[10px] text-slate-400 font-mono text-center">
                  Grants access to Google Calendar & Gmail
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-3 bg-slate-900/90 border border-slate-800 p-2.5 rounded-xl">
                {googleUser?.photoURL ? (
                  <img
                    src={googleUser.photoURL}
                    alt={googleUser.displayName || 'Google User'}
                    className="w-10 h-10 rounded-full border border-indigo-500/40 object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300">
                    <UserIcon className="w-5 h-5" />
                  </div>
                )}
                <div className="min-w-0 pr-2">
                  <div className="text-xs font-semibold text-white truncate">
                    {googleUser?.displayName || user?.name || 'Google Hunter'}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {googleUser?.email || user?.email}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleGoogleDisconnect}
                  title="Disconnect Google Account"
                  className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {authError && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{authError}</span>
          </div>
        )}
      </div>

      {/* Navigation Mode Tabs */}
      <div className="flex border-b border-slate-800">
        <button
          type="button"
          onClick={() => {
            setActiveTab('calendar');
            sound.play('uiClick');
          }}
          className={`flex items-center gap-2.5 px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider transition-all border-b-2 ${
            activeTab === 'calendar'
              ? 'text-indigo-400 border-indigo-500 bg-indigo-500/5'
              : 'text-slate-400 border-transparent hover:text-white hover:bg-slate-900/40'
          }`}
        >
          <CalendarDays className="w-4 h-4" />
          <span>Google Calendar Matrix</span>
          {events.length > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              {events.length}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('gmail');
            sound.play('uiClick');
          }}
          className={`flex items-center gap-2.5 px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider transition-all border-b-2 ${
            activeTab === 'gmail'
              ? 'text-indigo-400 border-indigo-500 bg-indigo-500/5'
              : 'text-slate-400 border-transparent hover:text-white hover:bg-slate-900/40'
          }`}
        >
          <Mail className="w-4 h-4" />
          <span>Gmail Hunter Dispatch</span>
          {messages.filter((m) => m.isUnread).length > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-rose-500/20 text-rose-300 border border-rose-500/30">
              {messages.filter((m) => m.isUnread).length} New
            </span>
          )}
        </button>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* TAB 1: GOOGLE CALENDAR MATRIX */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'calendar' && (
        <div className="space-y-6">
          {/* Calendar Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/80 p-4 rounded-xl border border-slate-800">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (!hasToken) {
                    handleGoogleConnect();
                    return;
                  }
                  setCreateEventModalOpen(true);
                }}
                className="btn-primary py-2 px-3.5 text-xs flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Schedule Custom Event
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!hasToken) {
                    handleGoogleConnect();
                    return;
                  }
                  handleSyncTodayQuests();
                }}
                className="btn-secondary py-2 px-3.5 text-xs flex items-center gap-1.5 text-amber-300 border-amber-500/30 hover:border-amber-500/50"
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                Sync Today's Quests ({user?.quests?.filter((q) => !q.done).length || 0} Pending)
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!hasToken) {
                    handleGoogleConnect();
                    return;
                  }
                  handleScheduleFocusChamber();
                }}
                className="btn-secondary py-2 px-3.5 text-xs flex items-center gap-1.5 text-indigo-300 border-indigo-500/30 hover:border-indigo-500/50"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                50-Min Focus Chamber
              </button>
            </div>

            <button
              type="button"
              onClick={loadCalendarEvents}
              disabled={calendarLoading || !hasToken}
              className="p-2 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-mono disabled:opacity-40"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${calendarLoading ? 'animate-spin' : ''}`} />
              Refresh Calendar
            </button>
          </div>

          {!hasToken ? (
            <div className="system-panel p-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto">
                <CalendarIcon className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto space-y-2">
                <h3 className="font-display text-lg font-bold text-white">
                  Connect Google Calendar
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Sign in with Google to display your upcoming schedule, time-block daily RPG quests into Google Calendar, and stay disciplined throughout the day.
                </p>
              </div>
              <button
                type="button"
                onClick={handleGoogleConnect}
                disabled={isAuthenticating}
                className="btn-primary py-2.5 px-6 text-xs mx-auto"
              >
                {isAuthenticating ? 'Connecting...' : 'Authorize Google Calendar'}
              </button>
            </div>
          ) : calendarLoading && events.length === 0 ? (
            <div className="system-panel p-12 text-center text-slate-400 font-mono text-xs animate-pulse">
              FETCHING CALENDAR TELEMETRY FROM GOOGLE...
            </div>
          ) : calendarError ? (
            <div className="system-panel p-6 border-rose-500/40 bg-rose-950/20 text-rose-300 text-xs flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-white mb-1">Google Calendar Sync Error</div>
                <div>{calendarError}</div>
                <button
                  onClick={loadCalendarEvents}
                  className="mt-3 text-xs underline font-mono text-indigo-300 hover:text-white"
                >
                  Retry Calendar Request
                </button>
              </div>
            </div>
          ) : events.length === 0 ? (
            <div className="system-panel p-10 text-center space-y-3 text-slate-400">
              <CalendarIcon className="w-10 h-10 mx-auto text-slate-600" />
              <div className="text-sm font-semibold text-white">No Upcoming Events Found</div>
              <p className="text-xs max-w-sm mx-auto">
                Your schedule is currently clear. Use "+ Schedule Custom Event" or "Sync Today's Quests" to organize your deep work blocks.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {events.map((evt) => {
                const isQuestBlock = evt.summary.includes('[HUNTER QUEST]');
                const isFocusBlock = evt.summary.includes('[FOCUS CHAMBER]');
                const startStr = evt.start?.dateTime
                  ? new Date(evt.start.dateTime).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : 'All Day';
                const startDateStr = evt.start?.dateTime
                  ? new Date(evt.start.dateTime).toLocaleDateString([], {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })
                  : evt.start?.date || '';
                const endStr = evt.end?.dateTime
                  ? new Date(evt.end.dateTime).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : '';

                return (
                  <div
                    key={evt.id}
                    className={`system-panel p-4 flex flex-col justify-between transition-all hover:border-slate-700 ${
                      isQuestBlock
                        ? 'border-amber-500/30 bg-gradient-to-br from-amber-500/5 via-slate-900/90 to-slate-900'
                        : isFocusBlock
                        ? 'border-indigo-500/30 bg-gradient-to-br from-indigo-500/5 via-slate-900/90 to-slate-900'
                        : ''
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider ${
                              isQuestBlock
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                : isFocusBlock
                                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                                : 'bg-slate-800 text-slate-300 border border-slate-700'
                            }`}
                          >
                            {isQuestBlock ? 'Quest Block' : isFocusBlock ? 'Focus Chamber' : 'Calendar Event'}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">
                            {startDateStr}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          {evt.htmlLink && (
                            <a
                              href={evt.htmlLink}
                              target="_blank"
                              rel="noreferrer"
                              title="Open in Google Calendar"
                              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteCalendarEvent(evt)}
                            title="Delete Event"
                            className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <h4 className="font-semibold text-sm text-white tracking-tight">
                        {evt.summary}
                      </h4>

                      {evt.description && (
                        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed whitespace-pre-line">
                          {evt.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-indigo-400" />
                        <span>
                          {startStr} {endStr ? `→ ${endStr}` : ''}
                        </span>
                      </div>
                      {evt.location && (
                        <div className="flex items-center gap-1 text-[11px] text-slate-500 truncate max-w-[140px]">
                          <MapPin className="w-3 h-3" />
                          <span>{evt.location}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 2: GMAIL HUNTER DISPATCH */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'gmail' && (
        <div className="space-y-6">
          {/* Gmail Action & Search Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/80 p-4 rounded-xl border border-slate-800">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (!hasToken) {
                    handleGoogleConnect();
                    return;
                  }
                  setComposeData({ to: '', subject: '', body: '' });
                  setComposeModalOpen(true);
                }}
                className="btn-primary py-2 px-3.5 text-xs flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                Compose Email
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!hasToken) {
                    handleGoogleConnect();
                    return;
                  }
                  handleSendDailyHunterDigest();
                }}
                className="btn-secondary py-2 px-3.5 text-xs flex items-center gap-1.5 text-amber-300 border-amber-500/30 hover:border-amber-500/50"
              >
                <FileText className="w-3.5 h-3.5 text-amber-400" />
                Send Daily Performance Digest
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={gmailSearchQuery}
                  onChange={(e) => setGmailSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') loadGmailMessages(gmailSearchQuery);
                  }}
                  placeholder="Search Gmail (e.g. is:unread)..."
                  className="bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none w-48 sm:w-64"
                />
              </div>

              <button
                type="button"
                onClick={() => loadGmailMessages(gmailSearchQuery)}
                disabled={gmailLoading || !hasToken}
                className="p-2 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-mono disabled:opacity-40"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${gmailLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {!hasToken ? (
            <div className="system-panel p-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto">
                <Mail className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto space-y-2">
                <h3 className="font-display text-lg font-bold text-white">
                  Connect Gmail Integration
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Sign in with Google to read unread emails, dispatch daily hunter accountability reports, and stay connected with your mentors and guild members.
                </p>
              </div>
              <button
                type="button"
                onClick={handleGoogleConnect}
                disabled={isAuthenticating}
                className="btn-primary py-2.5 px-6 text-xs mx-auto"
              >
                {isAuthenticating ? 'Connecting...' : 'Authorize Gmail Access'}
              </button>
            </div>
          ) : gmailLoading && messages.length === 0 ? (
            <div className="system-panel p-12 text-center text-slate-400 font-mono text-xs animate-pulse">
              RETRIEVING INBOX TELEMETRY FROM GMAIL...
            </div>
          ) : gmailError ? (
            <div className="system-panel p-6 border-rose-500/40 bg-rose-950/20 text-rose-300 text-xs flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-white mb-1">Gmail Sync Error</div>
                <div>{gmailError}</div>
                <button
                  onClick={() => loadGmailMessages(gmailSearchQuery)}
                  className="mt-3 text-xs underline font-mono text-indigo-300 hover:text-white"
                >
                  Retry Gmail Query
                </button>
              </div>
            </div>
          ) : messages.length === 0 ? (
            <div className="system-panel p-10 text-center space-y-3 text-slate-400">
              <Inbox className="w-10 h-10 mx-auto text-slate-600" />
              <div className="text-sm font-semibold text-white">No Emails Found</div>
              <p className="text-xs max-w-sm mx-auto">
                {gmailSearchQuery
                  ? `No messages matched the search query "${gmailSearchQuery}".`
                  : 'Your inbox is clear or all messages have been processed.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  onClick={() => handleOpenMessage(msg)}
                  className={`system-panel p-4 cursor-pointer hover:border-indigo-500/50 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                    msg.isUnread
                      ? 'border-indigo-500/40 bg-indigo-950/20 shadow-md shadow-indigo-950/40'
                      : 'bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="pt-0.5">
                      {msg.isUnread ? (
                        <div className="w-2.5 h-2.5 rounded-full bg-indigo-400 ring-4 ring-indigo-500/20" />
                      ) : (
                        <div className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-bold text-white truncate max-w-[200px]">
                          {msg.sender.replace(/<.*>/, '').trim() || msg.sender}
                        </span>
                        {msg.isUnread && (
                          <span className="px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 text-[9px] font-mono uppercase">
                            UNREAD
                          </span>
                        )}
                      </div>
                      <h4 className="text-xs font-semibold text-slate-200 truncate">
                        {msg.subject}
                      </h4>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        {msg.snippet}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                    <span className="text-[10px] font-mono text-slate-500">
                      {msg.date.split(' ').slice(0, 4).join(' ')}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTrashEmail(msg);
                      }}
                      title="Move to Trash"
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* MODAL 1: CREATE CALENDAR EVENT */}
      {/* ------------------------------------------------------------- */}
      {createEventModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="system-panel w-full max-w-lg p-6 text-white space-y-4 shadow-2xl border-slate-700">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-indigo-400" />
                <h3 className="font-display font-bold text-base text-white">
                  Schedule Event in Google Calendar
                </h3>
              </div>
              <button
                onClick={() => setCreateEventModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateEventSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                  Event Title *
                </label>
                <input
                  type="text"
                  required
                  value={eventFormData.summary}
                  onChange={(e) =>
                    setEventFormData({ ...eventFormData, summary: e.target.value })
                  }
                  placeholder="e.g. [HUNTER RAID] 2-Hour Algorithmic Practice"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Start Time
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={eventFormData.startTime}
                    onChange={(e) =>
                      setEventFormData({ ...eventFormData, startTime: e.target.value })
                    }
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                    End Time
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={eventFormData.endTime}
                    onChange={(e) =>
                      setEventFormData({ ...eventFormData, endTime: e.target.value })
                    }
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                  Location / Chamber
                </label>
                <input
                  type="text"
                  value={eventFormData.location}
                  onChange={(e) =>
                    setEventFormData({ ...eventFormData, location: e.target.value })
                  }
                  placeholder="e.g. Deep Work Chamber, Office, Gym"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                  Description / Quest Objectives
                </label>
                <textarea
                  rows={3}
                  value={eventFormData.description}
                  onChange={(e) =>
                    setEventFormData({ ...eventFormData, description: e.target.value })
                  }
                  placeholder="Target objectives, guidelines, deliverables..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setCreateEventModalOpen(false)}
                  className="btn-secondary py-2 px-4 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="btn-primary py-2 px-5 text-xs flex items-center gap-1.5"
                >
                  {actionLoading ? 'Creating in Google Calendar...' : 'Confirm & Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* MODAL 2: GMAIL MESSAGE DETAIL VIEWER */}
      {/* ------------------------------------------------------------- */}
      {selectedMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm">
          <div className="system-panel w-full max-w-2xl p-6 sm:p-7 text-white space-y-4 shadow-2xl border-slate-700 max-h-[85vh] flex flex-col">
            <div className="flex items-start justify-between border-b border-slate-800 pb-3 gap-3">
              <div>
                <span className="system-tag text-[9px] mb-1">GMAIL SECURE TRANSMISSION</span>
                <h3 className="font-display font-bold text-lg text-white">
                  {selectedMessage.subject}
                </h3>
              </div>
              <button
                onClick={() => setSelectedMessage(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1.5 text-xs font-mono bg-slate-900/90 p-3 rounded-lg border border-slate-800 text-slate-300">
              <div>
                <span className="text-slate-500">From:</span> {selectedMessage.sender}
              </div>
              {selectedMessage.to && (
                <div>
                  <span className="text-slate-500">To:</span> {selectedMessage.to}
                </div>
              )}
              <div>
                <span className="text-slate-500">Date:</span> {selectedMessage.date}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-1 py-2 text-xs text-slate-200 leading-relaxed font-sans whitespace-pre-wrap select-text">
              {selectedMessage.bodyText || selectedMessage.snippet || '(No text content)'}
            </div>

            <div className="flex items-center justify-between border-t border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => handleTrashEmail(selectedMessage)}
                className="btn-danger py-2 px-3 text-xs flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Move to Trash
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const replyTo = selectedMessage.sender.match(/<([^>]+)>/)?.[1] || selectedMessage.sender;
                    setComposeData({
                      to: replyTo,
                      subject: selectedMessage.subject.startsWith('Re:')
                        ? selectedMessage.subject
                        : `Re: ${selectedMessage.subject}`,
                      body: `\n\n--- On ${selectedMessage.date}, ${selectedMessage.sender} wrote:\n> ${selectedMessage.snippet}`,
                    });
                    setSelectedMessage(null);
                    setComposeModalOpen(true);
                  }}
                  className="btn-primary py-2 px-4 text-xs flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Reply via Gmail
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* MODAL 3: COMPOSE EMAIL */}
      {/* ------------------------------------------------------------- */}
      {composeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="system-panel w-full max-w-xl p-6 text-white space-y-4 shadow-2xl border-slate-700">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-indigo-400" />
                <h3 className="font-display font-bold text-base text-white">
                  Compose Email via Gmail
                </h3>
              </div>
              <button
                onClick={() => setComposeModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                  Recipient Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={composeData.to}
                  onChange={(e) => setComposeData({ ...composeData, to: e.target.value })}
                  placeholder="mentor@system.com or teammate@guild.com"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                  Subject *
                </label>
                <input
                  type="text"
                  required
                  value={composeData.subject}
                  onChange={(e) => setComposeData({ ...composeData, subject: e.target.value })}
                  placeholder="e.g. Hunter Progress Digest / Strategic Directive"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                  Email Message Body *
                </label>
                <textarea
                  rows={8}
                  required
                  value={composeData.body}
                  onChange={(e) => setComposeData({ ...composeData, body: e.target.value })}
                  placeholder="Write your email transmission here..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <span className="text-[10px] text-slate-500 font-mono">
                  Sender: {googleUser?.email || user?.email}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setComposeModalOpen(false)}
                    className="btn-secondary py-2 px-4 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSendEmailConfirmation}
                    className="btn-primary py-2 px-5 text-xs flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Review & Send
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* MANDATORY WORKSPACE CONFIRMATION MODAL */}
      {/* ------------------------------------------------------------- */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm">
          <div className="system-panel w-full max-w-md p-6 text-white space-y-4 shadow-2xl border-slate-700 animate-fadein">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  confirmModal.variant === 'danger'
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                    : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/40'
                }`}
              >
                {confirmModal.variant === 'danger' ? (
                  <AlertTriangle className="w-5 h-5" />
                ) : (
                  <CheckCircle2 className="w-5 h-5" />
                )}
              </div>
              <div>
                <h3 className="font-display font-bold text-base text-white">
                  {confirmModal.title}
                </h3>
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Google Workspace Confirmation
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/80 p-3 rounded-xl border border-slate-800">
              {confirmModal.description}
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                className="btn-secondary py-2 px-4 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={async () => {
                  setActionLoading(true);
                  try {
                    await confirmModal.onConfirm();
                    setConfirmModal({ ...confirmModal, isOpen: false });
                  } catch (err: any) {
                    alert(`Operation failed: ${err.message}`);
                  } finally {
                    setActionLoading(false);
                  }
                }}
                className={`py-2 px-5 text-xs font-mono font-bold uppercase tracking-wider rounded-xl transition-all shadow-lg ${
                  confirmModal.variant === 'danger'
                    ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'
                }`}
              >
                {actionLoading ? 'Processing...' : confirmModal.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

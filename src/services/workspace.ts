import { getGoogleAccessToken } from './googleAuth';

// ==========================================
// GOOGLE CALENDAR API
// ==========================================

export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  location?: string;
  htmlLink?: string;
  start: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  end: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  status?: string;
  attendees?: Array<{ email: string; displayName?: string; responseStatus?: string }>;
  colorId?: string;
}

export interface CreateEventPayload {
  summary: string;
  description?: string;
  location?: string;
  startTime: string; // ISO string or YYYY-MM-DD
  endTime: string; // ISO string or YYYY-MM-DD
  allDay?: boolean;
}

export const calendarService = {
  async getAuthHeaders(): Promise<HeadersInit> {
    const token = await getGoogleAccessToken();
    if (!token) {
      throw new Error('Google Workspace access token required. Please sign in with Google.');
    }
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  },

  async listEvents(options: {
    timeMin?: string;
    timeMax?: string;
    maxResults?: number;
    q?: string;
  } = {}): Promise<GoogleCalendarEvent[]> {
    const headers = await this.getAuthHeaders();
    const params = new URLSearchParams();

    // Default to events from start of today if timeMin not provided
    const now = options.timeMin || new Date(new Date().setHours(0, 0, 0, 0)).toISOString();
    params.set('timeMin', now);
    params.set('singleEvents', 'true');
    params.set('orderBy', 'startTime');
    params.set('maxResults', String(options.maxResults || 25));

    if (options.timeMax) params.set('timeMax', options.timeMax);
    if (options.q) params.set('q', options.q);

    const res = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?${params.toString()}`,
      { headers }
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `Calendar API error: ${res.statusText}`);
    }

    const data = await res.json();
    return data.items || [];
  },

  async createEvent(payload: CreateEventPayload): Promise<GoogleCalendarEvent> {
    const headers = await this.getAuthHeaders();

    const body: any = {
      summary: payload.summary,
      description: payload.description,
      location: payload.location,
    };

    if (payload.allDay) {
      body.start = { date: payload.startTime.split('T')[0] };
      body.end = { date: payload.endTime.split('T')[0] };
    } else {
      body.start = { dateTime: payload.startTime };
      body.end = { dateTime: payload.endTime };
    }

    const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `Failed to create calendar event: ${res.statusText}`);
    }

    return res.json();
  },

  async updateEvent(eventId: string, payload: Partial<CreateEventPayload>): Promise<GoogleCalendarEvent> {
    const headers = await this.getAuthHeaders();

    const body: any = {};
    if (payload.summary !== undefined) body.summary = payload.summary;
    if (payload.description !== undefined) body.description = payload.description;
    if (payload.location !== undefined) body.location = payload.location;
    if (payload.startTime) {
      body.start = payload.allDay
        ? { date: payload.startTime.split('T')[0] }
        : { dateTime: payload.startTime };
    }
    if (payload.endTime) {
      body.end = payload.allDay
        ? { date: payload.endTime.split('T')[0] }
        : { dateTime: payload.endTime };
    }

    const res = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(eventId)}`,
      {
        method: 'PATCH',
        headers,
        body: JSON.stringify(body),
      }
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `Failed to update calendar event: ${res.statusText}`);
    }

    return res.json();
  },

  async deleteEvent(eventId: string): Promise<void> {
    const headers = await this.getAuthHeaders();

    const res = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(eventId)}`,
      {
        method: 'DELETE',
        headers,
      }
    );

    if (!res.ok && res.status !== 204) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `Failed to delete calendar event: ${res.statusText}`);
    }
  },

  // Helper: Schedule a Hunter Quest focus block
  async syncQuestToCalendar(quest: {
    title: string;
    xp: number;
    gold: number;
    stat?: string;
    diff?: string;
  }): Promise<GoogleCalendarEvent> {
    const now = new Date();
    // Schedule 15 minutes from now for 45 minutes
    const start = new Date(now.getTime() + 15 * 60 * 1000);
    const end = new Date(start.getTime() + 45 * 60 * 1000);

    return this.createEvent({
      summary: `[HUNTER QUEST] ⚔️ ${quest.title}`,
      description: `⚔️ DARTH // SYSTEM Daily Quest Execution Block\n\nReward: +${quest.xp} XP | +${quest.gold} Gold\nAttribute: ${quest.stat?.toUpperCase() || 'GENERAL'}\nDifficulty: ${quest.diff || 'Normal'}\n\nMaintain unwavering focus and seal your Form of Truth proof upon completion.`,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      location: 'Deep Work Chamber',
    });
  },

  // Helper: Schedule Deep Focus block
  async scheduleFocusSession(minutes: number = 50, title: string = 'Deep Focus & Study Block'): Promise<GoogleCalendarEvent> {
    const now = new Date();
    const start = new Date(now.getTime() + 5 * 60 * 1000);
    const end = new Date(start.getTime() + minutes * 60 * 1000);

    return this.createEvent({
      summary: `[FOCUS CHAMBER] 🔮 ${title}`,
      description: `🔮 DARTH SYSTEM Focus Chamber Interval (${minutes} minutes)\n\nZero distractions. Single-task deliberate practice protocol.`,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      location: 'Focus Chamber',
    });
  },
};

// ==========================================
// GMAIL API
// ==========================================

export interface GmailMessageHeader {
  name: string;
  value: string;
}

export interface GmailMessageSummary {
  id: string;
  threadId: string;
  snippet: string;
  sender: string;
  subject: string;
  date: string;
  isUnread: boolean;
  hasAttachments?: boolean;
}

export interface GmailMessageDetail extends GmailMessageSummary {
  to?: string;
  bodyHtml?: string;
  bodyText?: string;
}

// RFC 2822 base64url encoder safe for Unicode
function makeRFC822Email(to: string, subject: string, bodyText: string, from?: string): string {
  const lines = [
    `To: ${to}`,
    ...(from ? [`From: ${from}`] : []),
    `Subject: =?utf-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 7bit',
    '',
    bodyText,
  ];

  const email = lines.join('\r\n');
  return btoa(unescape(encodeURIComponent(email)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

// Decode base64url Gmail body safely
function decodeBase64Url(base64Url: string): string {
  try {
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    return decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
  } catch (e) {
    try {
      return atob(base64Url.replace(/-/g, '+').replace(/_/g, '/'));
    } catch {
      return '';
    }
  }
}

function extractBodyFromPayload(payload: any): { text?: string; html?: string } {
  let text = '';
  let html = '';

  if (payload.body?.data) {
    const decoded = decodeBase64Url(payload.body.data);
    if (payload.mimeType === 'text/html') html = decoded;
    else text = decoded;
  }

  if (payload.parts && Array.isArray(payload.parts)) {
    for (const part of payload.parts) {
      if (part.mimeType === 'text/plain' && part.body?.data && !text) {
        text = decodeBase64Url(part.body.data);
      } else if (part.mimeType === 'text/html' && part.body?.data && !html) {
        html = decodeBase64Url(part.body.data);
      } else if (part.parts) {
        const nested = extractBodyFromPayload(part);
        if (nested.text && !text) text = nested.text;
        if (nested.html && !html) html = nested.html;
      }
    }
  }

  return { text, html };
}

export const gmailService = {
  async getAuthHeaders(): Promise<HeadersInit> {
    const token = await getGoogleAccessToken();
    if (!token) {
      throw new Error('Google Workspace access token required. Please sign in with Google.');
    }
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  },

  async listMessages(options: {
    q?: string;
    maxResults?: number;
    labelIds?: string[];
  } = {}): Promise<GmailMessageSummary[]> {
    const headers = await this.getAuthHeaders();
    const params = new URLSearchParams();

    params.set('maxResults', String(options.maxResults || 15));
    if (options.q) params.set('q', options.q);
    if (options.labelIds) {
      options.labelIds.forEach((lbl) => params.append('labelIds', lbl));
    }

    const listRes = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages?${params.toString()}`,
      { headers }
    );

    if (!listRes.ok) {
      const err = await listRes.json().catch(() => ({}));
      throw new Error(err.error?.message || `Gmail list error: ${listRes.statusText}`);
    }

    const listData = await listRes.json();
    const messages = listData.messages || [];

    if (messages.length === 0) return [];

    // Fetch batch details in parallel (first 15 messages)
    const details = await Promise.all(
      messages.map(async (msg: { id: string; threadId: string }) => {
        try {
          const itemRes = await fetch(
            `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date`,
            { headers }
          );
          if (!itemRes.ok) return null;
          const data = await itemRes.json();

          const headersList: GmailMessageHeader[] = data.payload?.headers || [];
          const subject = headersList.find((h) => h.name.toLowerCase() === 'subject')?.value || '(No Subject)';
          const sender = headersList.find((h) => h.name.toLowerCase() === 'from')?.value || 'Unknown Sender';
          const date = headersList.find((h) => h.name.toLowerCase() === 'date')?.value || '';
          const isUnread = Boolean(data.labelIds?.includes('UNREAD'));

          return {
            id: data.id,
            threadId: data.threadId,
            snippet: data.snippet || '',
            sender,
            subject,
            date,
            isUnread,
          } as GmailMessageSummary;
        } catch (e) {
          return null;
        }
      })
    );

    return details.filter((m): m is GmailMessageSummary => m !== null);
  },

  async getMessageDetails(messageId: string): Promise<GmailMessageDetail> {
    const headers = await this.getAuthHeaders();

    const res = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(messageId)}?format=full`,
      { headers }
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `Failed to fetch email: ${res.statusText}`);
    }

    const data = await res.json();
    const headersList: GmailMessageHeader[] = data.payload?.headers || [];
    const subject = headersList.find((h) => h.name.toLowerCase() === 'subject')?.value || '(No Subject)';
    const sender = headersList.find((h) => h.name.toLowerCase() === 'from')?.value || 'Unknown Sender';
    const to = headersList.find((h) => h.name.toLowerCase() === 'to')?.value || '';
    const date = headersList.find((h) => h.name.toLowerCase() === 'date')?.value || '';
    const isUnread = Boolean(data.labelIds?.includes('UNREAD'));

    const { text, html } = extractBodyFromPayload(data.payload || {});

    return {
      id: data.id,
      threadId: data.threadId,
      snippet: data.snippet || '',
      sender,
      to,
      subject,
      date,
      isUnread,
      bodyText: text,
      bodyHtml: html,
    };
  },

  async sendEmail(to: string, subject: string, bodyText: string): Promise<{ id: string; threadId: string }> {
    const headers = await this.getAuthHeaders();
    const raw = makeRFC822Email(to, subject, bodyText);

    const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers,
      body: JSON.stringify({ raw }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `Failed to send email: ${res.statusText}`);
    }

    return res.json();
  },

  async deleteMessage(messageId: string): Promise<void> {
    const headers = await this.getAuthHeaders();

    const res = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(messageId)}`,
      {
        method: 'DELETE',
        headers,
      }
    );

    if (!res.ok && res.status !== 204) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `Failed to permanently delete email: ${res.statusText}`);
    }
  },

  async trashMessage(messageId: string): Promise<void> {
    const headers = await this.getAuthHeaders();

    const res = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(messageId)}/trash`,
      {
        method: 'POST',
        headers,
      }
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `Failed to trash email: ${res.statusText}`);
    }
  },
};

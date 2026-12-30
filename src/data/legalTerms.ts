export interface LegalSection {
  id: string;
  title: string;
  content: string[];
}

export interface LegalDocument {
  id: string;
  title: string;
  subtitle: string;
  lastUpdated: string;
  version: string;
  summary: string;
  sections: LegalSection[];
}

export const TERMS_OF_SERVICE: LegalDocument = {
  id: 'terms',
  title: 'Terms and Conditions of Service',
  subtitle: 'DARTH // SYSTEM Solo Leveling Productivity Platform',
  lastUpdated: 'September 2026',
  version: '2.4.0',
  summary:
    'By accessing, registering for, or connecting external services (including Google Workspace and Firebase) to DARTH SYSTEM, you enter into a legally binding agreement governed by these Terms and Conditions.',
  sections: [
    {
      id: 'acceptance',
      title: '1. Acceptance of Terms & Eligibility',
      content: [
        'By creating an account, authenticating via Google Sign-In, or using any feature of the DARTH // SYSTEM platform (the "Service"), you confirm that you are at least 13 years of age (or the minimum legal age in your jurisdiction) and possess full legal capacity to enter into these Terms.',
        'If you do not agree to these Terms and Conditions in full, you must not access or use the Service, and you must discontinue any active sessions immediately.',
        'We reserve the right to revise, amend, or update these Terms at our sole discretion. Significant updates will be accompanied by an updated "Last Updated" timestamp and will be accessible directly through the application and the authentication gateway.'
      ]
    },
    {
      id: 'platform-description',
      title: '2. Description of the Service & System Architecture',
      content: [
        'DARTH SYSTEM is an elite, gamified personal productivity, habit formation, and solo leveling platform inspired by progression fantasy systems. It provides daily quest generation, 14-block routine tracking, skill progression trees, high-stakes boss battle planning, guild coordination, truth-verified proof logs, and optional Google Workspace synchronization.',
        'The Service offers both a complimentary tier ("Free Version") and an unrestricted lifetime tier ("Paid Version") unlocked through unique cryptographic activation keys, as well as an administrative tier reserved for the designated Project Owner.',
        'The Service is provided for personal self-development, fitness scheduling, and task management. It does not replace certified professional advice.'
      ]
    },
    {
      id: 'accounts-and-google',
      title: '3. Account Security & Google Sign-In Protocol',
      content: [
        'You may register an account using your email address and password or via third-party Single Sign-On (Google Sign-In provided through Firebase Authentication and Google Identity Services).',
        'When authenticating with Google, you grant DARTH SYSTEM permission to verify your email identity, display name, and avatar. All authentication credentials are encrypted using industry-standard protocols.',
        'You are solely responsible for maintaining the confidentiality of your credentials, password, and session access. You must promptly notify system administrators at darth.thechnologies2@gmail.com or lord.plageius2@gmail.com of any unauthorized compromise of your account.'
      ]
    },
    {
      id: 'google-workspace',
      title: '4. Google Workspace Sync & Explicit User Consent',
      content: [
        'The Service includes optional integration with Google Calendar and Gmail APIs to enable calendar focus blocks and hunter quest coordination.',
        'Every interaction that modifies Google Calendar events or dispatches emails via Gmail requires explicit, manual confirmation from you in the user interface. The Service will never create, edit, or delete external calendar entries or transmit emails autonomously without your direct command.',
        'OAuth access tokens for Google Workspace APIs are held strictly in temporary, volatile application memory during active browser sessions and are never persisted to unencrypted local storage or exported to third-party databases. You may disconnect your Google Workspace access at any time via the Google Workspace Hub or through your Google Account Security Settings at https://myaccount.google.com/permissions.'
      ]
    },
    {
      id: 'anti-cheat-oath',
      title: '5. Anti-Cheat Integrity, Form of Truth & Conduct',
      content: [
        'To preserve the sanctity and fairness of the global hunter leaderboards, guild battles, and rank progression, users agree to the Hunter Oath of Honesty.',
        'Falsifying quest completion, fabricating Form of Truth submission deliverables, manipulating client-side state, executing unauthorized automated scripts, or attempting to bypass server-side progression throttles constitutes a material violation of these Terms.',
        'The System administrators reserve the right to audit suspicious activity logs, demote hunter ranks, forfeit unearned gold and XP balances, or permanently terminate accounts found engaging in fraudulent leveling.'
      ]
    },
    {
      id: 'payment-and-licenses',
      title: '6. Paid Version Licenses, Pricing & Refund Policy',
      content: [
        'The lifetime Paid Version of DARTH SYSTEM is offered at a standard fee of Kenya Shillings Four Hundred (Ksh 400), payable via authorized mobile money channels (M-Pesa to 0181267642) or official administrator grant.',
        'Upon verified payment, the user receives an official 16-character alphanumeric license key (formatted as DARTH-XXXX-XXXX-XXXX) that permanently removes level restrictions, restores access to emergency rest shops, and unlocks S-Rank quest lines.',
        'Due to the digital and instantly consumable nature of activation codes, license key activations are non-refundable once applied to an account, except where mandated by statutory consumer protection regulations. In case of transfer requests or activation discrepancies, contact lord.plageius2@gmail.com.'
      ]
    },
    {
      id: 'health-disclaimer',
      title: '7. Health, Fitness & Physical Activity Disclaimer',
      content: [
        'DARTH SYSTEM incorporates physical exercise quests (push-ups, running, calisthenics, cold exposure, sleep discipline) and penalty challenges.',
        'The exercises and routines suggested are for motivational and habit-building purposes only. You must consult a licensed physician or healthcare professional prior to undertaking any rigorous physical training or drastic lifestyle change.',
        'You acknowledge and agree that your participation in physical quests is voluntary and at your own personal risk. Neither DARTH SYSTEM nor its operators shall be liable for any personal injury, fatigue, health impairment, or property damage resulting from your execution of daily quests.'
      ]
    },
    {
      id: 'intellectual-property',
      title: '8. Intellectual Property & Rights',
      content: [
        'All visual layouts, design assets, proprietary quest formulas, rank calculations, and custom software code comprising DARTH SYSTEM are the intellectual property of the project creators and owners.',
        'You are granted a revocable, limited, non-exclusive, non-transferable license to access and use the platform for personal, non-commercial use.',
        'You may not reverse-engineer, decompile, redistribute, resell, or exploit any portion of the platform without prior written authorization from the Project Owner.'
      ]
    },
    {
      id: 'termination',
      title: '9. Account Termination & Suspension',
      content: [
        'We reserve the right to suspend or terminate your account and revoke access to the Service at any time, with or without notice, if we determine that you have breached these Terms, attempted security breaches, or abused other hunters in guilds.',
        'You may terminate your account and cease using the Service at any time. You may also request complete data eradication by contacting lord.plageius2@gmail.com.'
      ]
    },
    {
      id: 'liability',
      title: '10. Limitation of Liability & Warranties',
      content: [
        'The Service is provided on an "AS IS" and "AS AVAILABLE" basis without warranties of any kind, express or implied, including merchantability, fitness for a particular purpose, or uninterrupted availability.',
        'To the fullest extent permitted by applicable law, in no event shall DARTH SYSTEM, its developers, or owners be liable for any indirect, incidental, punitive, or consequential damages arising out of your access to or inability to access the Service.'
      ]
    },
    {
      id: 'contact',
      title: '11. Governing Law & Contact Information',
      content: [
        'These Terms and Conditions shall be governed by and construed in accordance with applicable laws governing digital consumer software and electronic commerce.',
        'For legal inquiries, terms clarification, or support requests, contact: Email: lord.plageius2@gmail.com / darth.thechnologies2@gmail.com | Phone: +254 181 267 642 | Project Owner: Darth Plageius.'
      ]
    }
  ]
};

export const PRIVACY_POLICY: LegalDocument = {
  id: 'privacy',
  title: 'Privacy Policy',
  subtitle: 'Data Protection, Google User Data & Security Standards',
  lastUpdated: 'September 2026',
  version: '2.4.0',
  summary:
    'This Privacy Policy transparently explains how DARTH SYSTEM collects, utilizes, stores, and protects your personal data, specifically detailing our strict compliance with the Google API Services User Data Policy.',
  sections: [
    {
      id: 'data-collected',
      title: '1. Information We Collect',
      content: [
        'Account & Identity Information: When you register or sign in via Google, we collect your email address, display name, and public profile picture URL. We store a cryptographically hashed representation of passwords for standard email registrations; plain passwords are never stored.',
        'Productivity & Progression State: Completed quests, routine times, habit streaks, stat attributes, truth log entries (user-authored descriptions and deliverable links), gold balances, and unlock milestones.',
        'Technical & Session Information: Temporary session tokens, client-side application preferences (audio, volume, theme), and connection timestamps used to synchronize game saves across devices.'
      ]
    },
    {
      id: 'google-user-data',
      title: '2. Google User Data & Limited Use Disclosure',
      content: [
        'DARTH SYSTEM’s use and transfer to any other app of information received from Google APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements.',
        'Google Profile & Email: Used solely to authenticate your identity, bind your hunter progression safely to your verified email address, and prevent duplicate account exploitation.',
        'Google Calendar API: When you authorize Google Calendar sync, we retrieve calendar events strictly to detect schedule conflicts and assist you in creating focus block events corresponding to your daily quests. We only write events that you explicitly approve.',
        'Gmail API: When you authorize Gmail integration, we access email metadata and messages only upon your interactive demand to facilitate hunter communication updates. Emails are composed and sent strictly following your explicit manual confirmation.',
        'Zero Data Monetization: We DO NOT sell, rent, license, or monetize any Google user data or personal data to third-party ad networks, data brokers, or commercial aggregators.'
      ]
    },
    {
      id: 'token-security',
      title: '3. Token Handling & In-Memory Storage',
      content: [
        'All Google OAuth access tokens obtained during your session are maintained strictly in volatile in-memory state. They are NEVER written to local browser storage (localStorage, sessionStorage) or persisted to unencrypted hard drives.',
        'Tokens expire automatically upon session conclusion or browser tab closure, mitigating unauthorized access or session hijacking risks.'
      ]
    },
    {
      id: 'data-storage',
      title: '4. Data Storage & Infrastructure Security',
      content: [
        'Application state and user profiles are secured via Google Cloud Run infrastructure and Google Cloud Firebase Firestore databases configured with strict, authenticated security rules.',
        'All communications between your browser, our backend server, and Google API endpoints are encrypted in transit using industry-standard Transport Layer Security (TLS 1.3 / HTTPS).'
      ]
    },
    {
      id: 'user-rights',
      title: '5. Your Rights & Data Erasure',
      content: [
        'Right to Access & Portability: You have the right to inspect all personal progression and profile data stored about you at any time.',
        'Right to Revocation: You can revoke DARTH SYSTEM’s access to your Google account at any time via https://myaccount.google.com/permissions.',
        'Right to Erasure: You may request the permanent deletion of your hunter profile, quest logs, and account data by contacting lord.plageius2@gmail.com. Account deletion is executed within 72 hours of identity confirmation.'
      ]
    },
    {
      id: 'cookies',
      title: '6. Cookies & Tracking Technologies',
      content: [
        'DARTH SYSTEM does not utilize third-party advertising tracking pixels, cross-site trackers, or marketing surveillance cookies.',
        'We use essential local state storage exclusively to preserve your client UI preferences (e.g., sound volume settings, selected filter tabs) and active session tokens.'
      ]
    },
    {
      id: 'contact-privacy',
      title: '7. Privacy Contact & Inquiries',
      content: [
        'If you have questions or concerns regarding our privacy practices or Google API data compliance, contact: Email: lord.plageius2@gmail.com / darth.thechnologies2@gmail.com | Phone: +254 181 267 642.'
      ]
    }
  ]
};

export const GOOGLE_USER_DATA_DISCLOSURE: LegalDocument = {
  id: 'google-disclosure',
  title: 'Google API User Data & OAuth Policy Disclosure',
  subtitle: 'Transparency Regarding Google Scopes & Data Protection',
  lastUpdated: 'September 2026',
  version: '2.4.0',
  summary:
    'Comprehensive disclosure detailing why DARTH SYSTEM requests specific Google scopes, how data is protected, and how users maintain absolute control over their Google Workspace accounts.',
  sections: [
    {
      id: 'scopes-requested',
      title: '1. Authorized Google API Scopes',
      content: [
        'email & profile: Used exclusively for single-sign on verification and identifying your hunter account.',
        'https://www.googleapis.com/auth/calendar & calendar.events: Used to read calendar events so that daily quests can be scheduled around real-world commitments, and to write focus block events explicitly approved by you.',
        'https://www.googleapis.com/auth/gmail.readonly, gmail.compose & gmail.send: Used to review hunter coordination messages and transmit user-approved notifications.'
      ]
    },
    {
      id: 'limited-use-statement',
      title: '2. Compliance with Google Limited Use Requirements',
      content: [
        'DARTH SYSTEM strictly complies with the Google API Services User Data Policy, including the Limited Use requirements.',
        'Human Review Restrictions: We do not allow human staff or developers to read your Google Calendar entries or email messages unless you have given prior affirmative consent for debugging specific technical issues, or when necessary for security purposes.',
        'No Advertising or Profiling: Data retrieved from Google APIs is never used to build user profiles for advertising or to serve advertisements of any kind.'
      ]
    },
    {
      id: 'user-control',
      title: '3. Revocation & Control',
      content: [
        'You remain in complete control of your Google authorizations.',
        'You can disconnect Google Workspace from the app anytime with one click in the Google Workspace Hub, or revoke access globally at Google Security Settings: https://myaccount.google.com/permissions.'
      ]
    }
  ]
};

export const LICENSE_TERMS: LegalDocument = {
  id: 'license',
  title: 'Paid License & Refund Policy',
  subtitle: 'Hunter Tier Upgrades, Activation Keys & Digital Delivery',
  lastUpdated: 'September 2026',
  version: '2.4.0',
  summary:
    'Guidelines regarding the purchase, delivery, activation, and support of the DARTH SYSTEM Lifetime Paid Hunter License.',
  sections: [
    {
      id: 'pricing',
      title: '1. License Pricing & Scope',
      content: [
        'The Paid Version of DARTH SYSTEM is available as a single one-time payment of Ksh 400 (Kenya Shillings Four Hundred).',
        'There are no hidden recurring monthly subscription fees. A single activation key permanently unlocks all paid capabilities on your account.'
      ]
    },
    {
      id: 'delivery',
      title: '2. Payment Channels & Key Delivery',
      content: [
        'Official payments are made directly via M-Pesa to phone number 0181267642 (+254181267642) or via official direct administrative allocation.',
        'Upon payment verification, an official 16-character alphanumeric key is generated and provided to the user for instant activation in the Upgrade Modal.'
      ]
    },
    {
      id: 'refunds',
      title: '3. Digital Goods Refund Policy',
      content: [
        'Due to the digital and irreversible nature of software license keys, once a key has been redeemed and activated on an account, it is non-refundable.',
        'If an error occurs during payment processing or if a key fails to activate, our team will provide immediate replacement or resolution within 24 hours of receiving proof of payment at lord.plageius2@gmail.com.'
      ]
    }
  ]
};

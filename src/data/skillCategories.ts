import {
  Code,
  MessageSquare,
  Rocket,
  Activity,
  Brain,
  Languages,
  Palette,
  ShieldAlert,
  BarChart3,
  Flame,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { StatKey } from '../types';

export interface CategorizedSkill {
  id: string;
  name: string;
  category: SkillCategoryKey;
  stat: StatKey;
  description: string;
  syllabus: string[];
  recommendedWeeks: number;
}

export type SkillCategoryKey =
  | 'it_tech'
  | 'communications'
  | 'leadership_business'
  | 'physical_performance'
  | 'mindset_cognition'
  | 'languages'
  | 'creative_arts';

export interface SkillCategoryDef {
  key: SkillCategoryKey;
  label: string;
  shortLabel: string;
  icon: any;
  color: string;
  borderColor: string;
  bgColor: string;
  description: string;
}

export const SKILL_CATEGORIES: Record<SkillCategoryKey, SkillCategoryDef> = {
  it_tech: {
    key: 'it_tech',
    label: 'IT & Software Engineering',
    shortLabel: 'IT & Tech',
    icon: Code,
    color: 'text-cyan-400',
    borderColor: 'border-cyan-500/40',
    bgColor: 'bg-cyan-950/40',
    description: 'Full-stack systems, backend architecture, cloud infrastructure, AI models, and cybersecurity.',
  },
  communications: {
    key: 'communications',
    label: 'Communications & Media',
    shortLabel: 'Communications',
    icon: MessageSquare,
    color: 'text-amber-400',
    borderColor: 'border-amber-500/40',
    bgColor: 'bg-amber-950/40',
    description: 'High-stakes persuasion, public speaking, negotiation, rhetoric, and technical storytelling.',
  },
  leadership_business: {
    key: 'leadership_business',
    label: 'Leadership & Business Management',
    shortLabel: 'Business & Leadership',
    icon: Rocket,
    color: 'text-emerald-400',
    borderColor: 'border-emerald-500/40',
    bgColor: 'bg-emerald-950/40',
    description: 'Product strategy, financial accounting, agile operations, market analysis, and venture execution.',
  },
  physical_performance: {
    key: 'physical_performance',
    label: 'Physical & High Performance',
    shortLabel: 'Physical & Athletics',
    icon: Activity,
    color: 'text-rose-400',
    borderColor: 'border-rose-500/40',
    bgColor: 'bg-rose-950/40',
    description: 'Elite calisthenics, compound strength, cardiovascular endurance, mobility, and biohacking.',
  },
  mindset_cognition: {
    key: 'mindset_cognition',
    label: 'Mindset, Cognition & Psychology',
    shortLabel: 'Mind & Cognition',
    icon: Brain,
    color: 'text-purple-400',
    borderColor: 'border-purple-500/40',
    bgColor: 'bg-purple-950/40',
    description: 'Deep focus, stoic emotional discipline, speed reading, active recall, and mental stamina.',
  },
  languages: {
    key: 'languages',
    label: 'Languages & Linguistics',
    shortLabel: 'Languages',
    icon: Languages,
    color: 'text-indigo-400',
    borderColor: 'border-indigo-500/40',
    bgColor: 'bg-indigo-950/40',
    description: 'Conversational fluency, grammar mastery, kanji/characters, and multi-lingual comprehension.',
  },
  creative_arts: {
    key: 'creative_arts',
    label: 'Creative, Design & Arts',
    shortLabel: 'Creative & Design',
    icon: Palette,
    color: 'text-pink-400',
    borderColor: 'border-pink-500/40',
    bgColor: 'bg-pink-950/40',
    description: 'UI/UX interface design, music theory & composition, worldbuilding, and digital illustration.',
  },
};

export const PRESET_SKILLS: CategorizedSkill[] = [
  // IT & Tech
  {
    id: 'it_fullstack',
    name: 'Full-Stack Software Architecture (React, Node, TypeScript)',
    category: 'it_tech',
    stat: 'intelligence',
    description: 'Build enterprise-grade distributed web applications with modern frontend and backend architectures.',
    syllabus: [
      'Day 1-10: Advanced TypeScript, async paradigms, and design patterns',
      'Day 11-20: High-concurrency Node.js microservices and REST/GraphQL APIs',
      'Day 21-30: Database indexing, caching strategies (Redis), and production CI/CD',
    ],
    recommendedWeeks: 4,
  },
  {
    id: 'it_ai_ml',
    name: 'Artificial Intelligence, LLMs & Machine Learning',
    category: 'it_tech',
    stat: 'intelligence',
    description: 'Train neural architectures, implement retrieval-augmented generation (RAG), and fine-tune modern models.',
    syllabus: [
      'Day 1-10: Linear algebra fundamentals, PyTorch tensors, and supervised learning',
      'Day 11-20: Transformer attention mechanics, embeddings, and vector databases',
      'Day 21-30: Agentic workflows, tool invocation systems, and model quantization',
    ],
    recommendedWeeks: 4,
  },
  {
    id: 'it_cybersecurity',
    name: 'Cybersecurity, Penetration Testing & Network Defense',
    category: 'it_tech',
    stat: 'willpower',
    description: 'Analyze threat vectors, reverse-engineer exploits, and harden cloud network infrastructures.',
    syllabus: [
      'Day 1-10: TCP/IP networking internals, packet inspection, and packet sniffing',
      'Day 11-20: Web application vulnerability auditing (OWASP Top 10) & privilege escalation',
      'Day 21-30: Cryptographic primitives, zero-trust architecture, and incident response',
    ],
    recommendedWeeks: 4,
  },
  {
    id: 'it_cloud_devops',
    name: 'Cloud Engineering, Kubernetes & DevOps Automation',
    category: 'it_tech',
    stat: 'intelligence',
    description: 'Architect scalable containerized infrastructures across GCP, AWS, and Kubernetes clusters.',
    syllabus: [
      'Day 1-10: Docker multi-stage builds, container security, and Linux kernel namespaces',
      'Day 11-20: Kubernetes deployments, stateful sets, ingress controllers, and Helm charts',
      'Day 21-30: Infrastructure as Code (Terraform) and Prometheus/Grafana observability',
    ],
    recommendedWeeks: 4,
  },

  // Communications & Media
  {
    id: 'comm_public_speaking',
    name: 'High-Stakes Public Speaking & Keynote Delivery',
    category: 'communications',
    stat: 'charisma',
    description: 'Command room authority, master vocal modulation, eliminate filler words, and present captivating ideas.',
    syllabus: [
      'Day 1-10: Vocal projection, diaphragmatic breathing, and pacing control drills',
      'Day 11-20: Narrative arc construction, visual slide synthesis, and audience engagement',
      'Day 21-30: Impromptu Q&A handling under stress and 20-minute keynote live delivery',
    ],
    recommendedWeeks: 4,
  },
  {
    id: 'comm_negotiation',
    name: 'Tactical Negotiation, Sales & Persuasion',
    category: 'communications',
    stat: 'charisma',
    description: 'Win high-value contracts, navigate difficult objections, and apply behavioral economics.',
    syllabus: [
      'Day 1-10: Active listening, tactical mirroring, and emotional labeling frameworks',
      'Day 11-20: BATNA determination, anchoring techniques, and value trade-off matrix',
      'Day 21-30: High-pressure roleplay simulations and live commercial negotiation audits',
    ],
    recommendedWeeks: 4,
  },
  {
    id: 'comm_technical_writing',
    name: 'Technical & Executive Writing Clarity',
    category: 'communications',
    stat: 'intelligence',
    description: 'Transform complex technical concepts into crisp, persuasive memos, whitepapers, and documentation.',
    syllabus: [
      'Day 1-10: Sentence compression, removing passive voice, and cognitive load minimization',
      'Day 11-20: Architecture design document (RFC) authoring and executive brief framing',
      'Day 21-30: Editing for speed, diagramming complex workflows, and publication review',
    ],
    recommendedWeeks: 4,
  },

  // Leadership & Business
  {
    id: 'biz_strategy',
    name: 'Product Strategy & Venture Execution',
    category: 'leadership_business',
    stat: 'charisma',
    description: 'Identify unserved market demands, build unit-economic models, and execute rapid go-to-market loops.',
    syllabus: [
      'Day 1-10: User problem validation, competitive moat analysis, and value propositions',
      'Day 11-20: Financial forecasting, CAC/LTV unit economics, and pricing strategy',
      'Day 21-30: Sprint prioritization, MVP launch roadmap, and KPI tracking systems',
    ],
    recommendedWeeks: 4,
  },
  {
    id: 'biz_financial_modeling',
    name: 'Corporate Finance & Valuation Modeling',
    category: 'leadership_business',
    stat: 'intelligence',
    description: 'Analyze balance sheets, construct 3-statement financial models, and perform DCF valuation.',
    syllabus: [
      'Day 1-10: Income statement, cash flow statement, and balance sheet reconciliation',
      'Day 11-20: Discounted Cash Flow (DCF) modeling, WACC calculation, and sensitivity analysis',
      'Day 21-30: Capital allocation strategy, merger & acquisition dynamics, and portfolio theory',
    ],
    recommendedWeeks: 4,
  },

  // Physical & Performance
  {
    id: 'phys_calisthenics',
    name: 'Elite Calisthenics & Relative Body Strength',
    category: 'physical_performance',
    stat: 'attack',
    description: 'Master strict bodyweight leverage: muscle-ups, handstand pushups, front lever, and pistol squats.',
    syllabus: [
      'Day 1-10: Scapular retraction, false grip conditioning, and strict hollow body holds',
      'Day 11-20: Straight-arm strength progression (planche lean, back lever) and deep dips',
      'Day 21-30: 10 strict muscle-ups test, freestanding handstand balance, and dynamic flow',
    ],
    recommendedWeeks: 4,
  },
  {
    id: 'phys_endurance_vo2',
    name: 'VO2 Max Endurance & Cardiovascular Conditioning',
    category: 'physical_performance',
    stat: 'attack',
    description: 'Build an unbreakable aerobic engine with Zone 2 base training and Norwegian 4x4 interval protocols.',
    syllabus: [
      'Day 1-10: Heart rate zone calibration, nasal-only breathing pacing, and 45-min Zone 2 runs',
      'Day 11-20: High-intensity Norwegian 4x4 intervals, lactate threshold management',
      'Day 21-30: 10km pacing time trial, resting heart rate optimization, and recovery tracking',
    ],
    recommendedWeeks: 4,
  },

  // Mindset & Cognition
  {
    id: 'mind_deep_work',
    name: 'Deep Focus & Flow State Protocol',
    category: 'mindset_cognition',
    stat: 'willpower',
    description: 'Eradicate dopamine distraction, build 4-hour uninterrupted cognitive stamina, and enter flow on command.',
    syllabus: [
      'Day 1-10: Digital detox protocols, environment engineering, and 90-min focus blocks',
      'Day 11-20: Cognitive friction reduction, attention residue elimination, and deep note-taking',
      'Day 21-30: 4-hour single-task deep immersion trial and circadian energy mapping',
    ],
    recommendedWeeks: 4,
  },
  {
    id: 'mind_stoicism_emotional',
    name: 'Stoic Emotional Discipline & Pressure Inoculation',
    category: 'mindset_cognition',
    stat: 'balance',
    description: 'Develop unshakeable composure under crisis, eliminate reactivity, and master internal locus of control.',
    syllabus: [
      'Day 1-10: Dichotomy of control auditing, voluntary discomfort drills, and negative visualization',
      'Day 11-20: Physiological sigh response to acute stress and cognitive reframing protocols',
      'Day 21-30: High-stakes confrontation stress testing and daily stoic evening reviews',
    ],
    recommendedWeeks: 4,
  },

  // Languages
  {
    id: 'lang_japanese',
    name: 'Japanese Fluency & Kanji Comprehension',
    category: 'languages',
    stat: 'intelligence',
    description: 'Master Hiragana/Katakana, 500 essential Joyo Kanji, grammar particles, and conversational immersion.',
    syllabus: [
      'Day 1-10: Kana mastery, basic sentence structure (SOV), and Anki spaced repetition deck',
      'Day 11-20: 250 common Kanji radicals, particle usage (は, が, を, に), and listening comprehension',
      'Day 21-30: 15-minute uninterrupted conversation practice and native media translation',
    ],
    recommendedWeeks: 4,
  },
  {
    id: 'lang_spanish',
    name: 'Conversational Spanish & Latin Linguistics',
    category: 'languages',
    stat: 'intelligence',
    description: 'Achieve working B1 conversational fluency, verb conjugation mastery, and listening speed comprehension.',
    syllabus: [
      'Day 1-10: Present, past (pretérito/imperfecto), and future tense rapid conjugation drills',
      'Day 11-20: Subjunctive mood applications, idiomatic expressions, and podcasts at 1.2x speed',
      'Day 21-30: 30-minute fluent conversation with native speaker and cultural nuance mastery',
    ],
    recommendedWeeks: 4,
  },

  // Creative & Arts
  {
    id: 'art_ui_ux',
    name: 'UI/UX Product Design & Visual Hierarchy',
    category: 'creative_arts',
    stat: 'intelligence',
    description: 'Design mathematically balanced, accessible interfaces with Figma auto-layout, design tokens, and typography.',
    syllabus: [
      'Day 1-10: Typographic scales, optical alignment, 8pt spatial grid, and color contrast WCAG AA',
      'Day 11-20: Component design systems, interactive Figma variants, and micro-interactions',
      'Day 21-30: Full end-to-end mobile & desktop SaaS design prototype and usability audit',
    ],
    recommendedWeeks: 4,
  },
  {
    id: 'art_music_theory',
    name: 'Music Theory, Harmony & Instrument Mastery',
    category: 'creative_arts',
    stat: 'balance',
    description: 'Understand diatonic harmony, chord progressions, modal interchange, and keyboard/guitar improvisation.',
    syllabus: [
      'Day 1-10: Major/minor scales, interval ear training, and circle of fifths navigation',
      'Day 11-20: 7th chords, voice leading, secondary dominants, and rhythm synchronization',
      'Day 21-30: Compose an original 8-measure chord progression and solo over backing track',
    ],
    recommendedWeeks: 4,
  },
];

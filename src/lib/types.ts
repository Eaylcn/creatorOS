// Video Analysis API types

export interface CustomLink {
  id: string;
  title: string;
  url: string;
}

export interface VideoAnalysisRequest {
  transcript: string;
  gameName: string;
  episode: string;
  dictionaryEntries: { wrong: string; correct: string }[];
  notes: string;
  socialLinks: Record<string, string>;
  customLinks: CustomLink[];
}

export interface TitleSuggestion {
  text: string;
  tone: string;
  badge: string;
}

export interface Chapter {
  time: string;
  label: string;
}

export interface DescriptionSuggestion {
  label: string;
  hook: string;
  summary: string;
  niche: string;
  chapters: Chapter[];
  hashtags: string[];
}

export interface ThumbnailConcept {
  name: string;
  visual: string;
  textOverlay: string;
  colorPalette: string;
  aiPrompt: string;
}

export interface VideoAnalysisResponse {
  titles: TitleSuggestion[];
  descriptions: DescriptionSuggestion[];
  tags: string[];
  thumbnails: ThumbnailConcept[];
}

// Shorts Analysis types

export interface ShortsAnalysisRequest {
  title: string;
  description: string;
  transcript: string;
  gameName: string;
  dictionaryEntries: { wrong: string; correct: string }[];
  notes: string;
}

export interface ShortsScoreCard {
  overall: number;
  hook: number;
  flow: number;
  cta: number;
  seo: number;
}

export interface HookAlternative {
  text: string;
  approach: string;
  why: string;
}

export interface ShortsHookAnalysis {
  current: string;
  verdict: "Güçlü" | "Orta" | "Zayıf";
  comment: string;
  alternatives: HookAlternative[];
}

export interface FlowTimelineEntry {
  range: string;
  status: "strong" | "medium" | "weak";
  note: string;
}

export interface ShortsFlowAnalysis {
  timeline: FlowTimelineEntry[];
  dropoffPoint: string;
  retentionTip: string;
}

export interface CtaAlternative {
  text: string;
  style: string;
}

export interface ShortsCtaAnalysis {
  current: string;
  verdict: "Güçlü" | "Orta" | "Zayıf";
  alternatives: CtaAlternative[];
  timingTip: string;
}

export interface TitleAlternative {
  text: string;
  badge: string;
}

export interface ShortsTitleAnalysis {
  current: string;
  charCount: number;
  issues: string[];
  alternatives: TitleAlternative[];
}

export interface ShortsDescriptionAnalysis {
  current: string;
  issues: string[];
  optimized: string;
}

export interface SeriesPotentialItem {
  title: string;
  description: string;
}

export interface ShortsImprovements {
  strengths: string[];
  weaknesses: string[];
  nextTime: string[];
}

export interface ShortsAnalysisResponse {
  score: ShortsScoreCard;
  hookAnalysis: ShortsHookAnalysis;
  flowAnalysis: ShortsFlowAnalysis;
  ctaAnalysis: ShortsCtaAnalysis;
  titleAnalysis: ShortsTitleAnalysis;
  descriptionAnalysis: ShortsDescriptionAnalysis;
  seriesPotential: SeriesPotentialItem[];
  improvements: ShortsImprovements;
}

// Project types

export type DevStage = "Fikir" | "Prototip" | "Geliştirme" | "Beta" | "Yayında";

export interface Project {
  id: string;
  name: string;
  description: string;
  story: string;
  mechanics: string;
  uniqueMechanics: string;
  devStage: DevStage;
  createdAt: string; // ISO 8601
}

// Shorts Generator types

export type ShortsGeneratorSubMode = "gaming" | "vibecoding";
export type ShortsGeneratorInputMode = "from-video" | "free";
export type GamingShortsType = "Komik An" | "Şok An" | "Bilgi" | "Rehber" | "Nadir Item" | "Karşılaştırma";
export type VibeCodingShortsType = "Etkileşim / Anket" | "Mekanik Tanıtım" | "Devlog" | "Viral Deney";

export interface ShortsGeneratorRequest {
  subMode: ShortsGeneratorSubMode;
  // Gaming - from-video
  transcript?: string;
  videoTitle?: string;
  videoDescription?: string;
  // Gaming - free & VibeCoding shared
  gameName?: string;
  prompt?: string;
  shortsType?: string;
  // VibeCoding specific
  projectName?: string;
  projectDescription?: string;
  projectStory?: string;
  projectMechanics?: string;
  projectUniqueMechanics?: string;
  projectDevStage?: string;
  // Common
  dictionaryEntries: { wrong: string; correct: string }[];
  notes?: string;
  webSearchEnabled?: boolean;
}

export interface ShortsIdea {
  title: string;
  description: string;
  hashtags: string[];
  hook: string;
  cta: string;
  scenario: ShortsScenarioStep[];
}

export interface ShortsScenarioStep {
  timeRange: string;
  visual: string;
  audio: string;
  text?: string;
  effect?: string;
}

export interface ShortsGeneratorResponse {
  ideas: ShortsIdea[];
}

// Trend Radar types

export type TrendPlatform = "YouTube" | "TikTok" | "Twitch" | "Hepsi";
export type TrendContentType = "Shorts" | "Video" | "Hepsi";
export type TrendLevel = "Patlıyor" | "Yükseliyor" | "Erken Fırsat";
export type TrendLifespan = "kısa" | "orta" | "uzun";

export interface TrendRadarRequest {
  platform: TrendPlatform;
  niche: string; // opsiyonel — boşsa genel gaming
  contentType: TrendContentType;
}

export interface TrendContentIdea {
  title: string;
  hook: string;
  whyViral: string;
  contentType: "Shorts" | "Video";
}

export interface TrendItem {
  title: string;
  reason: string;
  level: TrendLevel;
  lifespan: TrendLifespan;
  platforms: string[];
  ideas: TrendContentIdea[];
}

export interface UrgentOpportunity {
  title: string;
  reason: string;
  timing: string;
}

export interface TrendRadarResponse {
  trends: TrendItem[];
  urgentOpportunities: UrgentOpportunity[];
  weeklySummary: string;
  risingGames: string[];
  decliningInterests: string[];
}

// Content Calendar types

export type ContentType = "Video" | "Shorts" | "Livestream";
export type ContentStatus = "Fikir" | "Hazırlanıyor" | "Çekildi" | "Yayında";

export interface ContentCalendarItem {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  contentType: ContentType;
  gameName: string;
  status: ContentStatus;
  notes: string;
  createdAt: string; // ISO 8601
}

export interface WeeklyPlanRequest {
  weekStart: string; // YYYY-MM-DD (Pazartesi)
  weeklyGoal: string;
  focusGames: string[];
  preferredTypes: ContentType[];
  existingItems: ContentCalendarItem[];
  trendData?: string; // Trend Radar'dan gelen özet
}

export interface WeeklyPlanSuggestion {
  date: string; // YYYY-MM-DD
  title: string;
  contentType: ContentType;
  gameName: string;
  reason: string;
  hook: string;
}

export interface WeeklyPlanResponse {
  suggestions: WeeklyPlanSuggestion[];
  weeklyStrategy: string;
  rhythmTip: string;
}

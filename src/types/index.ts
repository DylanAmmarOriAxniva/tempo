import { ActivityCategory, SubscriptionTier } from '@prisma/client';

export interface ActivityInput {
  title: string;
  description?: string;
  category: ActivityCategory;
  startTime: string;
  endTime: string;
  isLocked: boolean;
  priorityLevel?: number;
  location?: string;
}

export interface EnergyLogInput {
  activityId?: string;
  energyBefore: number;
  energyAfter: number;
  mood?: number;
  notes?: string;
}

export interface OnboardingInput {
  sleepStart: string;
  sleepEnd: string;
  socialPreference: number;
  goals: string[];
  activityTypes: ActivityCategory[];
}

export interface ConflictResolution {
  activityId: string;
  title: string;
  suggestedStart: string;
  suggestedEnd: string;
  reason: string;
}

export interface EnergySlot {
  start: string;
  end: string;
  score: number;
  category: ActivityCategory;
  reason: string;
}

export interface BalanceData {
  productivePct: number;
  socialPct: number;
  restPct: number;
  otherPct: number;
  avgEnergy: number;
}

export interface BurnoutTrigger {
  denseSchedule: boolean;
  lowEnergy: boolean;
  noBuffer: boolean;
  consecutiveHighLoad: boolean;
}

export interface TierLimits {
  aiRecommendationsPerWeek: number;
  gcalSync: boolean;
  gcalWrite: boolean;
  burnoutAlerts: boolean;
  balanceReports: boolean;
  statsHistoryDays: number;
}

export type { SubscriptionTier, ActivityCategory };

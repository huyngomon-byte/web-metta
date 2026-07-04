import { DEFAULT_COURSE_DEAL_SIZE, DEFAULT_DEAL_CURRENCY, WON_LEAD_STATUS, courseDealSizeDefaults } from '@/lib/constants';
import type { Lead } from '@/types/crm';

export const DEFAULT_DISCOUNT_PERCENT = 0;
const MAX_DISCOUNT_PERCENT = 100;

export type CourseDealSizeRule = {
  courseName: string;
  dealSize?: number;
  aliases?: readonly string[];
};

export type FinanceDefaultOptions = {
  preferExistingDealSize?: boolean;
};

const courseAliases: Record<string, string> = {
  'METTA Young Learners': 'METTA Young Learner',
  'Young Learners': 'METTA Young Learner',
  'Young Learner': 'METTA Young Learner',
  Phonics: 'METTA on Phonics',
};

function canonicalCourseName(course?: string) {
  const value = String(course || '').trim();
  return courseAliases[value] || value;
}

function hasCourseName(course?: string) {
  return Boolean(String(course || '').trim());
}

function normalizedCourseKey(course?: string) {
  return canonicalCourseName(course).toLowerCase();
}

function validDealSize(value?: number | string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

function courseRuleNames(item: CourseDealSizeRule) {
  return [item.courseName, ...(item.aliases || [])].map(normalizedCourseKey).filter(Boolean);
}

export function courseDealSize(course?: string, courseDeals: readonly CourseDealSizeRule[] = courseDealSizeDefaults) {
  const courseName = canonicalCourseName(course);
  const courseKey = normalizedCourseKey(courseName);
  const matched = courseDeals.find((item) => courseRuleNames(item).includes(courseKey));
  const fallbackMatched = courseDealSizeDefaults.find((item) => courseRuleNames(item).includes(courseKey));
  return validDealSize(matched?.dealSize) || validDealSize(fallbackMatched?.dealSize) || DEFAULT_COURSE_DEAL_SIZE;
}

export function normalizeDiscountPercent(value?: number | string) {
  if (value === undefined || value === null || value === '') return DEFAULT_DISCOUNT_PERCENT;
  const parsed = Number(String(value).replace(',', '.'));
  if (!Number.isFinite(parsed)) return DEFAULT_DISCOUNT_PERCENT;
  return Math.min(MAX_DISCOUNT_PERCENT, Math.max(0, parsed));
}

export function expectedRevenueFrom(dealSize?: number, discountPercent?: number | string) {
  const base = validDealSize(dealSize) || DEFAULT_COURSE_DEAL_SIZE;
  const discount = normalizeDiscountPercent(discountPercent);
  return Math.round(base * (100 - discount) / 100);
}

export function financeDefaultsForLead(
  lead: Partial<Lead>,
  courseDeals?: readonly CourseDealSizeRule[],
  options: FinanceDefaultOptions = {},
) {
  const configuredDealSize = courseDealSize(lead.interestedCourse, courseDeals);
  const existingDealSize = validDealSize(lead.dealSize);
  const preferExistingDealSize = options.preferExistingDealSize ?? !hasCourseName(lead.interestedCourse);
  const dealSize = preferExistingDealSize
    ? existingDealSize || configuredDealSize
    : configuredDealSize;
  const discountPercent = normalizeDiscountPercent(lead.discountPercent);
  const expectedRevenue = expectedRevenueFrom(dealSize, discountPercent);
  return {
    dealSize,
    discountPercent,
    expectedRevenue,
    dealCurrency: lead.dealCurrency || DEFAULT_DEAL_CURRENCY,
  };
}

export function expectedRevenueAmount(lead: Partial<Lead>, courseDeals?: readonly CourseDealSizeRule[]) {
  const finance = financeDefaultsForLead(lead, courseDeals);
  return Number(hasCourseName(lead.interestedCourse) ? finance.expectedRevenue : lead.expectedRevenue ?? finance.expectedRevenue) || 0;
}

export function revenueAmount(lead: Partial<Lead>, courseDeals?: readonly CourseDealSizeRule[]) {
  const explicitRevenue = validDealSize(lead.revenue);
  if (lead.status !== WON_LEAD_STATUS) return explicitRevenue || 0;
  if (!hasCourseName(lead.interestedCourse)) {
    const dealSize = validDealSize(lead.dealSize);
    return dealSize ? expectedRevenueFrom(dealSize, lead.discountPercent) : explicitRevenue || validDealSize(lead.expectedRevenue) || 0;
  }
  const finance = financeDefaultsForLead(lead, courseDeals, { preferExistingDealSize: !hasCourseName(lead.interestedCourse) });
  return finance.expectedRevenue || explicitRevenue || 0;
}

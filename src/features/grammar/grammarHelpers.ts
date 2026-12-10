import type { CSSProperties } from 'react';
import { isCardDue } from '@/domain/srs';
import type { GrammarPoint, GrammarStatus } from '@/domain/types';

export interface GrammarStatusMeta {
  status: GrammarStatus;
  label: string;
  badgeStyle: CSSProperties;
}

export const GRAMMAR_STATUS_ORDER: readonly GrammarStatus[] = [
  'new',
  'learning',
  'mastered',
];

export const GRAMMAR_STATUS_META: Record<GrammarStatus, GrammarStatusMeta> = {
  new: {
    status: 'new',
    label: 'ยังไม่เรียน',
    badgeStyle: {
      color: 'var(--ink-secondary)',
      backgroundColor: 'var(--bg-surface-alt)',
      borderColor: 'var(--border-hairline)',
    },
  },
  learning: {
    status: 'learning',
    label: 'กำลังฝึก',
    badgeStyle: {
      color: 'var(--status-hard-fg)',
      backgroundColor: 'var(--status-hard-bg)',
      borderColor: 'var(--status-hard-border)',
    },
  },
  mastered: {
    status: 'mastered',
    label: 'แม่นแล้ว',
    badgeStyle: {
      color: 'var(--status-good-fg)',
      backgroundColor: 'var(--status-good-bg)',
      borderColor: 'var(--status-good-border)',
    },
  },
};

const CLOZE_BLANK_REGEX = /(\[?_{2,}\]?|＿{2,})/;

export interface ClozePromptParts {
  before: string;
  blank: string;
  after: string;
  hasBlank: boolean;
}

export function splitClozePrompt(prompt: string): ClozePromptParts {
  const match = CLOZE_BLANK_REGEX.exec(prompt);
  if (!match || match.index === undefined) {
    return {
      before: prompt,
      blank: '___',
      after: '',
      hasBlank: false,
    };
  }
  const blank = match[0];
  return {
    before: prompt.slice(0, match.index),
    blank,
    after: prompt.slice(match.index + blank.length),
    hasBlank: true,
  };
}

export function buildCompletedClozeSentence(prompt: string, answer: string): string {
  const parts = splitClozePrompt(prompt);
  if (!parts.hasBlank) {
    return `${prompt.trim()} ${answer.trim()}`.trim();
  }
  return `${parts.before}${answer.trim()}${parts.after}`;
}

export function hasValidCloze(point: GrammarPoint): boolean {
  return Boolean(
    point.cloze &&
      point.cloze.prompt.trim().length > 0 &&
      point.cloze.answer.trim().length > 0,
  );
}

const STATUS_PRIORITY: Record<GrammarStatus, number> = {
  learning: 0,
  new: 1,
  mastered: 2,
};

export function sortGrammarForPractice(
  points: readonly GrammarPoint[],
  nowMs: number = Date.now(),
): GrammarPoint[] {
  return [...points].sort((a, b) => {
    const dueA = isCardDue(a.srs, nowMs) ? 0 : 1;
    const dueB = isCardDue(b.srs, nowMs) ? 0 : 1;
    if (dueA !== dueB) {
      return dueA - dueB;
    }
    if (dueA === 0 && a.srs.dueAt !== b.srs.dueAt) {
      return a.srs.dueAt - b.srs.dueAt;
    }
    const prioA = STATUS_PRIORITY[a.status];
    const prioB = STATUS_PRIORITY[b.status];
    if (prioA !== prioB) {
      return prioA - prioB;
    }
    if (a.order !== b.order) {
      return a.order - b.order;
    }
    return a.createdAt - b.createdAt;
  });
}

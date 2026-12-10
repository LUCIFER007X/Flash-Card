import type { Level } from '../../domain/types';

export interface LevelSummary {
  level: Level;
  totalCards: number;
  masteredCards: number;
  dueCards: number;
}

export type TarotSuit = 'wands' | 'cups' | 'swords' | 'pentacles';
export type TarotOrientation = 'upright' | 'reversed';
export type TarotSpreadId = 'single' | 'three' | 'timeline' | 'five' | 'ten' | 'celtic-cross'
  | 'relationship' | 'choice' | 'career' | 'week' | 'horseshoe';

export interface TarotCard {
  readonly id: string;
  readonly name: string;
  readonly nameEn: string;
  readonly arcana: 'major' | 'minor';
  readonly suit: TarotSuit | null;
  readonly number: number;
  readonly rank: string | null;
  readonly aliases: readonly string[];
  readonly imagery: string;
  readonly overview: string;
  readonly upright: string;
  readonly reversed: string;
  readonly sourceUrl: string;
}

export interface TarotPosition {
  readonly id: string;
  readonly label: string;
  readonly description: string;
}

export interface TarotSpread {
  readonly id: TarotSpreadId;
  readonly name: string;
  readonly positions: readonly TarotPosition[];
}

export interface TarotSelection {
  readonly card: string;
  readonly orientation: TarotOrientation;
}

export interface TarotReadingOptions {
  readonly cards?: readonly TarotSelection[];
  readonly allowReversals?: boolean;
}

export interface TarotReadingCard {
  readonly position: TarotPosition;
  readonly card: TarotCard;
  readonly orientation: TarotOrientation;
  readonly meaning: string;
}

export interface TarotReading {
  readonly mode: 'drawn' | 'manual';
  readonly spread: TarotSpread;
  readonly cards: readonly TarotReadingCard[];
  readonly summary: string;
}

export interface TarotSource {
  readonly title: string;
  readonly url: string;
  readonly license: string;
  readonly licenseUrl?: string;
}

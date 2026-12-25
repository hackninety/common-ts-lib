import type { TarotCard } from './types.js';

export const TAROT_ARTWORK_PATH = '/assets/tarot/rws-pam-a-v1';
const majorNames = [
  'Fool', 'Magician', 'High Priestess', 'Empress', 'Emperor', 'Hierophant', 'Lovers', 'Chariot', 'Strength',
  'Hermit', 'Wheel of Fortune', 'Justice', 'Hanged Man', 'Death', 'Temperance', 'Devil', 'Tower', 'Star',
  'Moon', 'Sun', 'Judgement', 'World',
];
const suitNames = { cups: 'Cups', pentacles: 'Pents', swords: 'Swords', wands: 'Wands' };

export function tarotArtwork(card: TarotCard) {
  const ordinal = String(card.number).padStart(2, '0');
  const original = card.suit
    ? suitNames[card.suit] + ordinal + '.jpg'
    : ordinal + '_' + majorNames[card.number].replaceAll(' ', '_') + '.jpg';
  return {
    imageUrl: 'https://mcp.0x7c.cc' + TAROT_ARTWORK_PATH + '/' + card.id + '.jpg',
    imageSourceUrl: 'https://github.com/mixvlad/TarotCards/blob/840b84d012c6b74dc1634fa2d00d1b21f5b28093/tarot/rider-waite/720px/' + encodeURIComponent(original),
  };
}

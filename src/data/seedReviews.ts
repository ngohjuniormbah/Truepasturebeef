import { Review, ReviewInput } from '../types/store';

export const SEED_REVIEWS: Array<{ id: string } & ReviewInput> = [
  {
    id: 'review-daniel-kowalski',
    author: 'Daniel Kowalski',
    rating: 5,
    quote:
      'The 28-day dry-aged bone-in ribeyes had clean crust and buttery marbling from edge to edge. Arrived rock-solid in dry ice two days after ordering.',
  },
  {
    id: 'review-rachel-morales',
    author: 'Rachel Morales',
    rating: 5,
    quote:
      'Switching our weekly dinners to TruePastureBeefs chicken breasts and whole roasting chickens made an immediate difference. No excess water in the pan—just crisp skin and honest flavor.',
  },
  {
    id: 'review-thomas-lindholm',
    author: 'Thomas Lindholm',
    rating: 5,
    quote:
      'We keep our chest freezer stocked with their 85/15 ground beef, New York strips, and pasture chicken thighs. Consistent weights, easy vacuum packs, and zero middleman markup.',
  },
];

export const INITIAL_FALLBACK_REVIEWS: Review[] = SEED_REVIEWS;

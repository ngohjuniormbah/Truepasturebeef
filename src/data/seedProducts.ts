import type { Product } from '../types/store';

const cuts = [
  {
    "slug": "whole-chicken",
    "name": "Whole Chicken",
    "shortDescription": "A whole bird for roasting or breaking down into individual portions.",
    "cookingGuide": "Roast whole with lemon and herbs, then use the bones for stock.",
    "category": "Pasture Chicken",
    "featured": true,
    "priceCents": 2495
  },
  {
    "slug": "chicken-feet",
    "name": "Chicken Feet",
    "shortDescription": "Skin-on feet for full-bodied broths and stocks.",
    "cookingGuide": "Simmer gently with aromatics, then strain the broth.",
    "category": "Pasture Chicken",
    "featured": false,
    "priceCents": 495
  },
  {
    "slug": "chicken-leg-quarters",
    "name": "Chicken Leg Quarters",
    "shortDescription": "The thigh and drumstick together in one skin-on cut.",
    "cookingGuide": "Roast skin-side up or braise with onions and herbs.",
    "category": "Pasture Chicken",
    "featured": false,
    "priceCents": 650
  },
  {
    "slug": "chicken-breasts",
    "name": "Chicken Breasts",
    "shortDescription": "Boneless, skinless breast fillets with a mild flavor.",
    "cookingGuide": "Slice across the grain for stir-fries or sear whole fillets.",
    "category": "Pasture Chicken",
    "featured": true,
    "priceCents": 1250
  },
  {
    "slug": "mixed-chicken-cuts",
    "name": "Mixed Chicken Cuts",
    "shortDescription": "An assortment of chicken pieces for a tray roast or stew.",
    "cookingGuide": "Arrange pieces by size and remove each as it finishes cooking.",
    "category": "Pasture Chicken",
    "featured": false,
    "priceCents": 695
  },
  {
    "slug": "chicken-drumsticks",
    "name": "Chicken Drumsticks",
    "shortDescription": "Individual bone-in drumsticks with the skin on.",
    "cookingGuide": "Season all sides, then roast on a rack or grill over indirect heat.",
    "category": "Pasture Chicken",
    "featured": false,
    "priceCents": 599
  },
  {
    "slug": "chicken-wings",
    "name": "Chicken Wings",
    "shortDescription": "Whole wings with skin for roasting or grilling.",
    "cookingGuide": "Separate at the joints if desired, pat dry and season before roasting.",
    "category": "Pasture Chicken",
    "featured": true,
    "priceCents": 600
  },
  {
    "slug": "chicken-gizzards",
    "name": "Chicken Gizzards",
    "shortDescription": "Firm, meaty giblets for braises, gravies and frying.",
    "cookingGuide": "Braise until tender before browning in a skillet.",
    "category": "Pasture Chicken",
    "featured": false,
    "priceCents": 500
  },
  {
    "slug": "bone-in-beef-steaks",
    "name": "Bone-In Beef Steaks",
    "shortDescription": "Broad steaks cut across the bone, with a visible marrow center.",
    "cookingGuide": "Brown both sides and braise gently with stock and aromatics.",
    "category": "Steaks",
    "featured": false,
    "priceCents": 999
  },
  {
    "slug": "cross-cut-beef-ribs",
    "name": "Cross-Cut Beef Ribs",
    "shortDescription": "Meaty strips of beef rib cut across several bones.",
    "cookingGuide": "Braise with broth until tender and finish under the grill.",
    "category": "Roasts & Brisket",
    "featured": true,
    "priceCents": 950
  },
  {
    "slug": "beef-chunks",
    "name": "Beef Chunks",
    "shortDescription": "Rustic pieces of beef for slow-cooked dishes.",
    "cookingGuide": "Brown in batches before adding stock and simmering gently.",
    "category": "Roasts & Brisket",
    "featured": false,
    "priceCents": 899
  },
  {
    "slug": "diced-beef",
    "name": "Diced Beef",
    "shortDescription": "Small cubes of beef for stews, curries and pot pies.",
    "cookingGuide": "Sear the cubes in batches so they brown evenly.",
    "category": "Roasts & Brisket",
    "featured": false,
    "priceCents": 899
  },
  {
    "slug": "strip-steaks",
    "name": "Strip Steaks",
    "shortDescription": "Boneless steaks with a narrow fat edge and a fine grain.",
    "cookingGuide": "Sear the fat edge first, then brown each side and rest before slicing.",
    "category": "Steaks",
    "featured": true,
    "priceCents": 1899
  },
  {
    "slug": "bone-in-ribeye-steaks",
    "name": "Bone-In Ribeye Steaks",
    "shortDescription": "Thick, marbled steaks with the rib bone attached.",
    "cookingGuide": "Start over indirect heat and finish with a hot sear.",
    "category": "Steaks",
    "featured": false,
    "priceCents": 2199
  },
  {
    "slug": "boneless-ribeye-steaks",
    "name": "Boneless Ribeye Steaks",
    "shortDescription": "Richly marbled ribeyes, cut into individual steaks.",
    "cookingGuide": "Pat dry, season and sear in a heavy skillet.",
    "category": "Steaks",
    "featured": true,
    "priceCents": 2399
  }
] as const;

export const SEED_PRODUCTS: Product[] = cuts.map((cut) => ({
  ...cut,
  id: 'catalog-' + cut.slug,
  imageUrl: '/images/cuts/' + cut.slug + '.webp',
  description: cut.shortDescription,
  cutType: cut.name,
  weightLabel: cut.slug === 'whole-chicken' ? 'whole bird' : 'lb',
  weightOz: cut.slug === 'whole-chicken' ? 64 : 16,
  stock: 25, // Maximum request quantity per cut.
  inStock: true,
  ranchOrigin: 'Confirmed with your order',
  agingDays: 0,
}));

export const PRODUCT_IMAGE_PRESETS = SEED_PRODUCTS.map(({ name, imageUrl }) => ({ label: name, url: imageUrl }));
export const INITIAL_FALLBACK_PRODUCTS = SEED_PRODUCTS;

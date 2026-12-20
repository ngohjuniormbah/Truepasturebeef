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

const additionalCuts = [
  {
    "slug": "t-bone-steaks",
    "name": "T-Bone Steaks",
    "shortDescription": "Strip and tenderloin on opposite sides of the T-shaped bone.",
    "cookingGuide": "Sear over direct heat, then finish over a cooler part of the grill.",
    "category": "Steaks",
    "featured": false,
    "priceCents": 2399
  },
  {
    "slug": "filet-mignon",
    "name": "Filet Mignon",
    "shortDescription": "Boneless medallions from the center of the beef tenderloin.",
    "cookingGuide": "Pat the steaks dry and sear in a heavy pan before resting.",
    "category": "Steaks",
    "featured": false,
    "priceCents": 3499
  },
  {
    "slug": "ground-beef",
    "name": "Ground Beef",
    "shortDescription": "Ground beef for smash burgers, chili, and meatballs.",
    "cookingGuide": "Brown in a hot skillet in small batches.",
    "category": "Ground & Burgers",
    "featured": false,
    "priceCents": 999
  },
  {
    "slug": "split-chicken-breast",
    "name": "Bone-In Split Chicken Breasts",
    "shortDescription": "Skin-on breast halves with the rib bones attached.",
    "cookingGuide": "Roast skin-side up, then rest before carving.",
    "category": "Pasture Chicken",
    "featured": false,
    "priceCents": 1099
  },
  {
    "slug": "chicken-breast-cutlets",
    "name": "Chicken Breast Cutlets",
    "shortDescription": "Thin breast slices for quick skillet cooking.",
    "cookingGuide": "Bread lightly and pan-fry, or sear with lemon and herbs.",
    "category": "Pasture Chicken",
    "featured": false,
    "priceCents": 1399
  },
  {
    "slug": "chicken-tenderloins",
    "name": "Chicken Tenderloins",
    "shortDescription": "Narrow, tender strips from the underside of the breast.",
    "cookingGuide": "Thread onto skewers or bread for pan-frying.",
    "category": "Pasture Chicken",
    "featured": false,
    "priceCents": 1499
  },
  {
    "slug": "chicken-thighs",
    "name": "Bone-In Chicken Thighs",
    "shortDescription": "Skin-on dark meat with the thigh bone intact.",
    "cookingGuide": "Brown the skin in a skillet and finish in the oven.",
    "category": "Pasture Chicken",
    "featured": false,
    "priceCents": 899
  },
  {
    "slug": "boneless-chicken-thighs",
    "name": "Boneless Chicken Thighs",
    "shortDescription": "Skinless thigh meat, ready for slicing or grilling.",
    "cookingGuide": "Marinate, grill over medium heat, and slice across the grain.",
    "category": "Pasture Chicken",
    "featured": false,
    "priceCents": 1299
  },
  {
    "slug": "wing-drumettes",
    "name": "Chicken Wing Drumettes",
    "shortDescription": "Meaty first wing sections with one central bone.",
    "cookingGuide": "Roast on a rack and toss in sauce just before serving.",
    "category": "Pasture Chicken",
    "featured": false,
    "priceCents": 899
  },
  {
    "slug": "wing-flats",
    "name": "Chicken Wing Flats",
    "shortDescription": "Two-bone middle wing sections with the tips removed.",
    "cookingGuide": "Pat dry and roast in a single layer for crisp skin.",
    "category": "Pasture Chicken",
    "featured": false,
    "priceCents": 899
  },
  {
    "slug": "wing-tips",
    "name": "Chicken Wing Tips",
    "shortDescription": "The slim outer wing sections, prized for making stock.",
    "cookingGuide": "Simmer with onion and herbs, then strain.",
    "category": "Pasture Chicken",
    "featured": false,
    "priceCents": 400
  },
  {
    "slug": "chicken-backs",
    "name": "Chicken Backs",
    "shortDescription": "Meaty backbones for golden broth and chicken soup.",
    "cookingGuide": "Roast the backs before simmering for a deeper stock.",
    "category": "Pasture Chicken",
    "featured": false,
    "priceCents": 449
  },
  {
    "slug": "chicken-necks",
    "name": "Chicken Necks",
    "shortDescription": "Small bone-in cuts for stock, soups, and gravies.",
    "cookingGuide": "Simmer gently with vegetables and strain the finished stock.",
    "category": "Pasture Chicken",
    "featured": false,
    "priceCents": 525
  },
  {
    "slug": "chicken-livers",
    "name": "Chicken Livers",
    "shortDescription": "Rich, delicate giblets for p\u00e2t\u00e9 and skillet dishes.",
    "cookingGuide": "Trim connective tissue and saut\u00e9 with shallots.",
    "category": "Pasture Chicken",
    "featured": false,
    "priceCents": 699
  },
  {
    "slug": "chicken-hearts",
    "name": "Chicken Hearts",
    "shortDescription": "Small, firm giblets suited to skewers and braises.",
    "cookingGuide": "Trim and thread onto skewers or braise in stock.",
    "category": "Pasture Chicken",
    "featured": false,
    "priceCents": 799
  },
  {
    "slug": "chicken-skin-and-fat",
    "name": "Chicken Skin & Fat",
    "shortDescription": "Unrendered chicken skin and fat for homemade schmaltz.",
    "cookingGuide": "Dice and render slowly in a heavy pan, then strain.",
    "category": "Pasture Chicken",
    "featured": false,
    "priceCents": 699
  },
  {
    "slug": "chicken-tails",
    "name": "Chicken Tails",
    "shortDescription": "Rich, skin-on tail portions for roasting and skewers.",
    "cookingGuide": "Roast on a rack or grill over moderate heat.",
    "category": "Pasture Chicken",
    "featured": false,
    "priceCents": 599
  },
  {
    "slug": "chicken-heads",
    "name": "Chicken Heads",
    "shortDescription": "Whole heads offered as a specialty stock ingredient.",
    "cookingGuide": "Simmer with other stock bones and strain thoroughly.",
    "category": "Pasture Chicken",
    "featured": false,
    "priceCents": 375
  },
  {
    "slug": "chicken-cartilage",
    "name": "Chicken Cartilage",
    "shortDescription": "Small pieces of cartilage for nankotsu-style skewers.",
    "cookingGuide": "Season, skewer, and grill, or coat lightly before frying.",
    "category": "Pasture Chicken",
    "featured": false,
    "priceCents": 850
  }
] as const;

export const ADDITIONAL_CUT_IDS = new Set(additionalCuts.map((cut) => 'catalog-' + cut.slug));

const refreshedPhotos = new Set<string>(['whole-chicken', 'boneless-ribeye-steaks', 'chicken-breasts', 'diced-beef', 'chicken-drumsticks', ...additionalCuts.map((cut) => cut.slug)]);

export const SEED_PRODUCTS: Product[] = [...cuts, ...additionalCuts].map((cut) => ({
  ...cut,
  id: 'catalog-' + cut.slug,
  imageUrl: `/images/${refreshedPhotos.has(cut.slug) ? 'butcher' : 'cuts'}/${cut.slug}.webp`,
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

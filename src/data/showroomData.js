export const BRAND = {
  name: 'MZ-KHANDIES',
  subName: 'KOLLECTION',
  fullName: 'Mz-Khandies Kollection',
  handle: 'mz_Khandies kollections',
  motto: 'Walker of Creativity',
  tagline: 'Designed and Styled by Mz-Khandies',
  location: 'Accra, Ghana · Worldwide Delivery',
  phonePrimary: '+233 54 823 3238',
  phoneSecondary: '+233 24 318 9477',
  email: 'myzzkhandy@gmail.com',
  whatsappNumber: '233548233238',
  stylingQuote:
    'I style individuals with intention, confidence and identity. From everyday looks to special moments, my goal is to help you show up as your best self.',
};

export const CURRENCIES = {
  GHS: { code: 'GHS', symbol: '₵', rate: 1 },
  USD: { code: 'USD', symbol: '$', rate: 0.065 },
  GBP: { code: 'GBP', symbol: '£', rate: 0.052 },
  EUR: { code: 'EUR', symbol: '€', rate: 0.061 },
};

export function formatPrice(amountGHS, currencyCode = 'GHS') {
  if (amountGHS == null) return 'ON REQUEST';
  const cur = CURRENCIES[currencyCode] || CURRENCIES.GHS;
  const converted = Math.round(amountGHS * cur.rate);
  if (currencyCode === 'GHS') return `GHS ${converted.toLocaleString('en-US')}`;
  return `${cur.symbol}${converted.toLocaleString('en-US')}`;
}

export function buildWhatsAppUrl(message) {
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

// 6 Signature Editorial Looks for the Frameless Continuous-Scrub 3D Lookbook
export const LOOKBOOK_LOOKS = [
  {
    id: 'look-pom-piped',
    number: '01',
    collectionKey: 'pieces-of-me',
    collectionTitle: 'PIECES OF ME',
    subtitle: 'TWO PIECES · MADE TO PAIR',
    moodBg: '#EFECE7',
    story:
      "Every lesson, setback, silent prayer, and win stitched into raw indigo denim. Every piece tells a different part of the story.",
    mainImage: '/assets/collections/pieces-of-me/pom-piped-yoke-front.webp',
    gallery: [
      { label: '01 FRONT', src: '/assets/collections/pieces-of-me/pom-piped-yoke-front.webp' },
      { label: '02 WITH CAP', src: '/assets/collections/pieces-of-me/pom-piped-yoke-red-cap.webp' },
      { label: '03 CAMPAIGN', src: '/assets/hero/hero-pieces-of-me-trio.webp' },
    ],
    pieces: [
      {
        id: 'pom-piped-yoke-jacket',
        name: 'Piped-Yoke Denim Jacket',
        category: 'Unisex Outerwear',
        priceGHS: 1500,
        sizes: ['S', 'M', 'L', 'XL'],
        cutout: '/assets/rail/rail-pom-piped-yoke.webp',
      },
      {
        id: 'cap-footprint-red',
        name: 'Footprint Trucker Cap — Crimson',
        category: 'Headwear',
        priceGHS: 150,
        sizes: ['OS'],
        cutout: '/assets/caps/cap-trucker-red.webp',
      },
    ],
  },
  {
    id: 'look-pom-full',
    number: '02',
    collectionKey: 'pieces-of-me',
    collectionTitle: 'PIECES OF ME',
    subtitle: 'TWO PIECES · COLLECTOR DENIM',
    moodBg: '#ECE8E1',
    story:
      'Assorted multicolored buttons densely hand-sewn across raw indigo — celebrating growth, creativity, and the journey that made us whole.',
    mainImage: '/assets/collections/pieces-of-me/pom-full-front-standing.webp',
    gallery: [
      { label: '01 STANDING', src: '/assets/collections/pieces-of-me/pom-full-front-standing.webp' },
      { label: '02 NAVY CAP', src: '/assets/collections/pieces-of-me/pom-full-front-navy-cap.webp' },
      { label: '03 DETAIL', src: '/assets/collections/pieces-of-me/pom-full-front-open-detail.webp' },
    ],
    pieces: [
      {
        id: 'pom-full-button-jacket',
        name: 'Full-Front Button Jacket',
        category: 'Unisex Outerwear',
        priceGHS: 1500,
        sizes: ['S', 'M', 'L', 'XL'],
        cutout: '/assets/rail/rail-pom-full-buttons.webp',
      },
      {
        id: 'cap-footprint-navy',
        name: 'Footprint Trucker Cap — Navy',
        category: 'Headwear',
        priceGHS: 150,
        sizes: ['OS'],
        cutout: '/assets/caps/cap-trucker-navy.webp',
      },
    ],
  },
  {
    id: 'look-terra-olive',
    number: '03',
    collectionKey: 'terra',
    collectionTitle: 'TERRA',
    subtitle: 'THREE PIECES · UNISEX TAILORING',
    moodBg: '#ECEBE5',
    story:
      'A blend of elegance, bold simplicity, and the creative spirit that defines Mz-Khandies Kollection. Crafted with purpose.',
    mainImage: '/assets/collections/terra/terra-olive-female-full.webp',
    gallery: [
      { label: '01 FULL', src: '/assets/collections/terra/terra-olive-female-full.webp' },
      { label: '02 SEATED', src: '/assets/collections/terra/terra-olive-female-seated.webp' },
      { label: '03 MALE FIT', src: '/assets/collections/terra/terra-olive-male-bucket-hat.webp' },
    ],
    pieces: [
      {
        id: 'terra-olive-3pc',
        name: 'TERRA 3-Piece Set — Earth Olive',
        category: 'Vest · Shirt · Wide Trousers',
        priceGHS: 1500,
        sizes: ['S', 'M', 'L', 'XL'],
        cutout: '/assets/rail/rail-terra-olive-vest.webp',
      },
      {
        id: 'terra-bucket-hat',
        name: 'Footprint Bucket Hat — Obsidian',
        category: 'Headwear',
        priceGHS: 150,
        sizes: ['OS'],
        cutout: '/assets/caps/cap-bucket-black.webp',
      },
    ],
  },
  {
    id: 'look-terra-black',
    number: '04',
    collectionKey: 'terra',
    collectionTitle: 'TERRA',
    subtitle: 'THREE PIECES · MONOCHROME',
    moodBg: '#EAEAE7',
    story:
      'Relaxed cropped black layered vest with flowing side straps and our signature embroidered footprints.',
    mainImage: '/assets/collections/terra/terra-black-male-full.webp',
    gallery: [
      { label: '01 MALE FIT', src: '/assets/collections/terra/terra-black-male-full.webp' },
      { label: '02 FEMALE FIT', src: '/assets/collections/terra/terra-black-female-bucket-hat.webp' },
      { label: '03 CAMPAIGN', src: '/assets/hero/promo-terra-designed-for-you.webp' },
    ],
    pieces: [
      {
        id: 'terra-black-3pc',
        name: 'TERRA 3-Piece Set — Obsidian',
        category: 'Vest · Tee · Wide Trousers',
        priceGHS: 1500,
        sizes: ['S', 'M', 'L', 'XL'],
        cutout: '/assets/rail/rail-terra-black-vest.webp',
      },
      {
        id: 'terra-bucket-hat-02',
        name: 'Footprint Bucket Hat — Obsidian',
        category: 'Headwear',
        priceGHS: 150,
        sizes: ['OS'],
        cutout: '/assets/caps/cap-bucket-black.webp',
      },
    ],
  },
  {
    id: 'look-unfolding-hickory',
    number: '05',
    collectionKey: 'unfolding',
    collectionTitle: 'UNFOLDING',
    subtitle: 'TWO PIECES · ARTISAN DENIM',
    moodBg: '#F0EFEA',
    story:
      'Growth, resilience, and the beauty of evolving into who you were created to be — told in hickory denim and raw frayed seams.',
    mainImage: '/assets/collections/unfolding/unfolding-hickory-stripe-front.webp',
    gallery: [
      { label: '01 FRONT', src: '/assets/collections/unfolding/unfolding-hickory-stripe-front.webp' },
      { label: '02 BACK', src: '/assets/collections/unfolding/unfolding-hickory-stripe-back.webp' },
      { label: '03 POCKET', src: '/assets/collections/unfolding/unfolding-hickory-stripe-pocket-detail.webp' },
    ],
    pieces: [
      {
        id: 'unfolding-hickory-2pc',
        name: 'Hickory-Stripe 2-Piece Set',
        category: 'Overshirt · Raw-Hem Trousers',
        priceGHS: 1500,
        sizes: ['S', 'M', 'L', 'XL'],
        cutout: '/assets/rail/rail-unfolding-hickory.webp',
      },
      {
        id: 'cap-footprint-black-unfold',
        name: 'Footprint Trucker Cap — Obsidian',
        category: 'Headwear',
        priceGHS: 150,
        sizes: ['OS'],
        cutout: '/assets/caps/cap-trucker-black.webp',
      },
    ],
  },
  {
    id: 'look-unfolding-safetypin',
    number: '06',
    collectionKey: 'unfolding',
    collectionTitle: 'UNFOLDING',
    subtitle: 'TWO PIECES · SIGNATURE DENIM',
    moodBg: '#EDECE7',
    story:
      'Tailored raw indigo denim styled with bold silver safety-pin accents and crisp white stitching.',
    mainImage: '/assets/collections/unfolding/unfolding-safety-pin-full.webp',
    gallery: [
      { label: '01 FULL', src: '/assets/collections/unfolding/unfolding-safety-pin-full.webp' },
      { label: '02 SEATED', src: '/assets/collections/unfolding/unfolding-safety-pin-seated.webp' },
      { label: '03 VIDEO ▶', src: '/assets/videos/reel-unfolding-safetypin-studio.mp4', isVideo: true },
    ],
    pieces: [
      {
        id: 'unfolding-safetypin-2pc',
        name: 'Safety-Pin Denim 2-Piece Set',
        category: 'Overshirt · Wide Trousers',
        priceGHS: 1500,
        sizes: ['S', 'M', 'L', 'XL'],
        cutout: '/assets/rail/rail-unfolding-safety-pin.webp',
      },
      {
        id: 'pom-track-jacket',
        name: 'Footprint Piped Track Jacket',
        category: 'Outerwear Layer',
        priceGHS: 1500,
        sizes: ['S', 'M', 'L', 'XL'],
        cutout: '/assets/rail/rail-track-jacket-black.webp',
      },
    ],
  },
];

// 9 Hook-Aligned Transparent Hanging Garments for "The Rail"
export const RAIL_ITEMS = [
  {
    id: 'rail-pom-piped-yoke',
    collection: 'PIECES OF ME',
    name: 'Piped-Yoke Button Jacket',
    subtitle: 'Raw Indigo Denim · Hand-Sewn Buttons',
    priceGHS: 1500,
    sizes: ['S', 'M', 'L', 'XL'],
    railImage: '/assets/rail/rail-pom-piped-yoke.webp',
    editorialImage: '/assets/collections/pieces-of-me/pom-piped-yoke-front.webp',
    detailImage: '/assets/collections/pieces-of-me/pom-shoulder-cluster-detail.webp',
    description:
      'Relaxed cropped short-sleeve indigo denim zip jacket with crisp white trim and colorful hand-sewn buttons.',
    fabric: 'Heavyweight Cotton Denim · White Stitch Detail',
  },
  {
    id: 'rail-pom-full-buttons',
    collection: 'PIECES OF ME',
    name: 'Full-Front Button Jacket',
    subtitle: 'Raw Indigo Denim · Collector Edition',
    priceGHS: 1500,
    sizes: ['S', 'M', 'L', 'XL'],
    railImage: '/assets/rail/rail-pom-full-buttons.webp',
    editorialImage: '/assets/collections/pieces-of-me/pom-full-front-standing.webp',
    detailImage: '/assets/collections/pieces-of-me/pom-full-front-open-detail.webp',
    description:
      'Assorted colorful buttons densely hand-stitched across both front panels — every button symbolizes a distinct chapter, setback, and triumph.',
    fabric: '14oz Raw Cotton Denim · Antique Metal Zipper',
  },
  {
    id: 'rail-terra-olive-vest',
    collection: 'TERRA · 3-PIECE',
    name: 'TERRA Layered Vest Set — Olive',
    subtitle: 'Unisex 3-Piece · Vest, Shirt & Trousers',
    priceGHS: 1500,
    sizes: ['S', 'M', 'L', 'XL'],
    railImage: '/assets/rail/rail-terra-olive-vest.webp',
    editorialImage: '/assets/collections/terra/terra-olive-female-full.webp',
    detailImage: '/assets/collections/terra/terra-olive-female-seated.webp',
    description:
      'Relaxed olive cropped vest with flowing side straps and white embroidered footprints. Comes as a complete 3-piece unisex set.',
    fabric: 'Smooth Matte Suiting · Crisp Cotton Shirt',
  },
  {
    id: 'rail-terra-black-vest',
    collection: 'TERRA · 3-PIECE',
    name: 'TERRA Layered Vest Set — Black',
    subtitle: 'Unisex 3-Piece · All-Black Set',
    priceGHS: 1500,
    sizes: ['S', 'M', 'L', 'XL'],
    railImage: '/assets/rail/rail-terra-black-vest.webp',
    editorialImage: '/assets/collections/terra/terra-black-male-full.webp',
    detailImage: '/assets/collections/terra/terra-black-female-bucket-hat.webp',
    description:
      'Clean jet-black cropped vest with flowing side straps and our signature embroidered footprints. Comes with matching wide-leg trousers.',
    fabric: 'Smooth Black Suiting · Relaxed Fit',
  },
  {
    id: 'rail-unfolding-hickory',
    collection: 'UNFOLDING · 2-PIECE',
    name: 'Hickory-Stripe Overshirt Set',
    subtitle: '2-Piece · Reversed Frayed Pocket',
    priceGHS: 1500,
    sizes: ['S', 'M', 'L', 'XL'],
    railImage: '/assets/rail/rail-unfolding-hickory.webp',
    editorialImage: '/assets/collections/unfolding/unfolding-hickory-stripe-front.webp',
    detailImage: '/assets/collections/unfolding/unfolding-hickory-stripe-pocket-detail.webp',
    description:
      'Indigo hickory-stripe boxy zip overshirt with a reversed washed frayed front pocket, four white buttons, and embossed leather footprint hem patch.',
    fabric: 'Yarn-Dyed Hickory Denim · Vegetable-Tanned Leather Patch',
  },
  {
    id: 'rail-unfolding-safety-pin',
    collection: 'UNFOLDING · 2-PIECE',
    name: 'Safety-Pin Denim Overshirt Set',
    subtitle: '2-Piece · Silver Safety-Pin Detail',
    priceGHS: 1500,
    sizes: ['S', 'M', 'L', 'XL'],
    railImage: '/assets/rail/rail-unfolding-safety-pin.webp',
    editorialImage: '/assets/collections/unfolding/unfolding-safety-pin-full.webp',
    detailImage: '/assets/collections/unfolding/unfolding-safety-pin-seated.webp',
    description:
      'Dark indigo short-sleeve overshirt and matching wide-leg denim trousers finished with hand-pinned silver safety pins and white stitching.',
    fabric: 'Heavyweight Indigo Denim · Silver Pin Detail',
  },
  {
    id: 'rail-track-jacket-black',
    collection: 'FOOTPRINT CAPSULE',
    name: 'Footprint Track Jacket — Black',
    subtitle: 'Black · Crisp White Trim',
    priceGHS: 1500,
    sizes: ['S', 'M', 'L', 'XL'],
    railImage: '/assets/rail/rail-track-jacket-black.webp',
    editorialImage: '/assets/collections/pieces-of-me/pom-track-jacket-black-editorial.webp',
    detailImage: '/assets/collections/pieces-of-me/pom-track-jacket-black-editorial.webp',
    description:
      'Elevated black zip-up track jacket with crisp white sleeve piping and embroidered footprints on the chest.',
    fabric: 'Soft Structured Knit · Ribbed Collar & Cuffs',
  },
  {
    id: 'rail-track-jacket-white',
    collection: 'FOOTPRINT CAPSULE',
    name: 'Footprint Track Jacket — White',
    subtitle: 'Crisp White · Black Trim',
    priceGHS: 1500,
    sizes: ['S', 'M', 'L', 'XL'],
    railImage: '/assets/rail/rail-track-jacket-white.webp',
    editorialImage: '/assets/rail/rail-track-jacket-white.webp',
    detailImage: '/assets/rail/rail-track-jacket-white.webp',
    description:
      'Crisp white zip-up track jacket with bold black curved sleeve trim and embroidered black footprints on the chest.',
    fabric: 'Soft Cotton Knit · Contrast Trim',
  },
  {
    id: 'rail-denim-twotone-jacket',
    collection: 'STREETWEAR',
    name: 'Two-Tone Cropped Denim Jacket',
    subtitle: 'Dark Indigo & Light-Wash Denim',
    priceGHS: 1400,
    sizes: ['S', 'M', 'L', 'XL'],
    railImage: '/assets/rail/rail-denim-twotone-jacket.webp',
    editorialImage: '/assets/rail/rail-denim-twotone-jacket.webp',
    detailImage: '/assets/rail/rail-denim-twotone-jacket.webp',
    description:
      'Cropped dark-indigo button jacket paired with a light-wash denim collar, statement chest pocket, and turned cuffs.',
    fabric: 'Heavyweight Washed & Raw Indigo Denim',
  },
];

// 11 Bespoke Luxury Agbadas for the 3D Couture Vault
export const AGBADA_ITEMS = [
  {
    id: 'agbada-craftsman-tools',
    code: '01',
    category: 'AGBADA',
    name: 'Artisan Tools Agbada',
    palette: 'Obsidian · Crimson & Silver',
    motif: 'Hand-Embroidered Craftsman Tools & Kufi',
    priceGHS: 3200,
    sizes: ['S', 'M', 'L', 'XL', 'CUSTOM'],
    image: '/assets/atelier-agbada/agbada-black-craftsman-tools.webp',
    story:
      'Paintbrushes, wrenches, hammers, and set-squares hand-embroidered in silver and crimson across matte obsidian.',
  },
  {
    id: 'agbada-ivory-burgundy',
    code: '02',
    category: 'AGBADA',
    name: 'Regal Ivory & Burgundy',
    palette: 'Warm Ivory · Burgundy & Slate',
    motif: 'Floral Lattice & Embroidered Kufi',
    priceGHS: 3000,
    sizes: ['S', 'M', 'L', 'XL', 'CUSTOM'],
    image: '/assets/atelier-agbada/agbada-ivory-burgundy-medallion.webp',
    story:
      'Dense geometric lattice neckline descending into four interlocking burgundy floral medallions.',
  },
  {
    id: 'agbada-stone-grey-olive',
    code: '03',
    category: 'AGBADA',
    name: 'Stone Grey & Olive Medallion',
    palette: 'Stone Grey · Deep Olive & Silver',
    motif: 'Checkerboard Placket & Four Vertical Florals',
    priceGHS: 3000,
    sizes: ['S', 'M', 'L', 'XL', 'CUSTOM'],
    image: '/assets/atelier-agbada/agbada-stone-grey-olive-front.webp',
    sideImage: '/assets/atelier-agbada/agbada-stone-grey-olive-side.webp',
    story:
      'Tailored stone-grey ceremonial Agbada detailed with olive geometric checkerboard stitchwork and four descending floral medallions.',
  },
  {
    id: 'agbada-silver-eyelets',
    code: '04',
    category: 'AGBADA',
    name: 'Velvet & Silver Eyelets',
    palette: 'Jet Black · Brushed Silver',
    motif: 'Velvet Placket w/ Metallic Grommets',
    priceGHS: 3200,
    sizes: ['S', 'M', 'L', 'XL', 'CUSTOM'],
    image: '/assets/atelier-agbada/agbada-black-silver-eyelets.webp',
    story:
      'Plush black velvet inset traced with silver botanical petals finished with bold silver eyelets.',
  },
  {
    id: 'agbada-braided-knot',
    code: '05',
    category: 'AGBADA',
    name: '3D Braided Gold Relief',
    palette: 'Obsidian · Antique Gold',
    motif: 'Raised Braided Medallion & Beadwork',
    priceGHS: 3400,
    sizes: ['S', 'M', 'L', 'XL', 'CUSTOM'],
    image: '/assets/atelier-agbada/agbada-black-gold-braided-knot.webp',
    story:
      'Asymmetric gold geometry balanced by a three-dimensional braided knot medallion studded with hand-sewn beads.',
  },
  {
    id: 'agbada-sage-gold-swirl',
    code: '06',
    category: 'AGBADA',
    name: 'Sculptural Sage Jacquard',
    palette: 'Cream · Sage & Burnished Gold',
    motif: 'Gold-Outlined Swirl Embroidery',
    priceGHS: 3300,
    sizes: ['S', 'M', 'L', 'XL', 'CUSTOM'],
    image: '/assets/atelier-agbada/agbada-cream-sage-gold-swirl-detail.webp',
    story:
      'Heavily textured jacquard embroidery featuring interlocking spiral swirls outlined in luminous metallic gold.',
  },
  {
    id: 'agbada-ceremonial-vessels',
    code: '07',
    category: 'AGBADA',
    name: 'Cobalt Ceremonial Vessels',
    palette: 'Slate Grey · Royal Cobalt',
    motif: 'Ornate Ginger Jars & Radiating Stitch',
    priceGHS: 3200,
    sizes: ['S', 'M', 'L', 'XL', 'CUSTOM'],
    image: '/assets/atelier-agbada/agbada-slate-grey-ceremonial-vessels.webp',
    story:
      'Cobalt-and-white ceremonial vessels radiating fine stitched rays across cool slate suiting, with matching Kufi.',
  },
  {
    id: 'agbada-crowned-gorilla',
    code: '08',
    category: 'AGBADA',
    name: 'Crowned Sovereign Tapestry',
    palette: 'Jet Black · Gold & Ochre',
    motif: 'Woven Tapestry Chest Portrait',
    priceGHS: 3500,
    sizes: ['S', 'M', 'L', 'XL', 'CUSTOM'],
    image: '/assets/atelier-agbada/agbada-black-crowned-gorilla.webp',
    story:
      'Statement menswear featuring an intricate woven and embroidered portrait crowned in gold.',
  },
  {
    id: 'agbada-royal-purple',
    code: '09',
    category: 'AGBADA',
    name: 'Royal Amethyst Lattice',
    palette: 'Deep Purple · Tonal Lavender',
    motif: 'Tonal Geometric Embroidery',
    priceGHS: 2900,
    sizes: ['S', 'M', 'L', 'XL', 'CUSTOM'],
    image: '/assets/atelier-agbada/agbada-royal-purple-lattice.webp',
    story:
      'Rich deep purple ceremonial Agbada finished with shimmering lavender lattice embroidery.',
  },
  {
    id: 'agbada-gold-stars',
    code: '10',
    category: 'AGBADA',
    name: 'Celestial Patchwork White',
    palette: 'Crisp White · Gold & Lavender',
    motif: 'Tiled Squares, Tassel & Gold Stars',
    priceGHS: 3100,
    sizes: ['S', 'M', 'L', 'XL', 'CUSTOM'],
    image: '/assets/atelier-agbada/agbada-white-gold-stars-patchwork.webp',
    story:
      'Crisp white ceremonial drape featuring embroidered geometric tiles, a gold lantern tassel, and cascading stars.',
  },
  {
    id: 'agbada-white-moto',
    code: '11',
    category: 'AGBADA',
    name: 'Ivory Geometric Moto',
    palette: 'Ivory White · Bronze & Silver',
    motif: 'Circular Fan Medallion & Moto Icons',
    priceGHS: 3100,
    sizes: ['S', 'M', 'L', 'XL', 'CUSTOM'],
    image: '/assets/atelier-agbada/agbada-white-motorcycle-medallion.webp',
    story:
      'Classic circular medallion embroidery paired with twin embroidered motorcycles at the lower corners.',
  },
];

// 6 Bespoke & Tailored Kaftans for the Dedicated Kaftan House Section
export const KAFTAN_ITEMS = [
  {
    id: 'kaftan-teal-obsidian',
    code: '01',
    name: 'Teal & Obsidian Dual-Stripe Kaftan',
    silhouette: 'Long-Sleeve Senator Tailoring',
    palette: 'Deep Petrol Teal · Matte Black Trim',
    priceGHS: 1100,
    sizes: ['S', 'M', 'L', 'XL', 'CUSTOM'],
    image: '/assets/atelier-kaftans/kaftan-teal-obsidian-stripe.webp',
    story:
      'Sharp asymmetric twin obsidian placket bands across textured petrol-teal suiting, finished with a subtle metallic chest bar.',
  },
  {
    id: 'kaftan-lavender-plum',
    code: '02',
    name: 'Lavender & Plum Architectural Kaftan',
    silhouette: 'Long-Sleeve Tailored Two-Piece',
    palette: 'Soft Lilac · Royal Plum Trim',
    priceGHS: 1100,
    sizes: ['S', 'M', 'L', 'XL', 'CUSTOM'],
    image: '/assets/atelier-kaftans/kaftan-lavender-plum-trim.webp',
    story:
      'Clean contemporary tailoring in luminous lilac accented with precision deep-plum geometric neckline and welt pocket piping.',
  },
  {
    id: 'kaftan-amber-crown',
    code: '03',
    name: 'Burnt Amber Sovereign Kaftan',
    silhouette: 'Long-Sleeve Formal Kaftan',
    palette: 'Burnt Ochre · Onyx & Gold Chain Pin',
    priceGHS: 1150,
    sizes: ['S', 'M', 'L', 'XL', 'CUSTOM'],
    image: '/assets/atelier-kaftans/kaftan-amber-onyx-crown.webp',
    story:
      'Statement burnt-amber suiting anchored by a graphic black-and-gold diagonal stripe chest panel and regal crown lapel chain.',
  },
  {
    id: 'kaftan-charcoal-short',
    code: '04',
    name: 'Charcoal Heather Short-Sleeve Kaftan',
    silhouette: 'Short-Sleeve Modern Kaftan',
    palette: 'Heather Charcoal · Midnight Navy Trim',
    priceGHS: 950,
    sizes: ['S', 'M', 'L', 'XL', 'CUSTOM'],
    image: '/assets/atelier-kaftans/kaftan-charcoal-navy-short.webp',
    story:
      'Effortless daytime refinement in breathable heather charcoal with crisp midnight-navy button tab and pocket detailing.',
  },
  {
    id: 'kaftan-royal-navy-tassel',
    code: '05',
    name: 'Royal Navy Tassel Couture Kaftan',
    silhouette: 'Ceremonial Kaftan & Yellow Fila',
    palette: 'Deep Navy · Ochre Gold & Woven Hem',
    priceGHS: 1250,
    sizes: ['S', 'M', 'L', 'XL', 'CUSTOM'],
    image: '/assets/atelier-kaftans/kaftan-royal-navy-tassel.webp',
    story:
      'Minimalist royal-navy ceremonial kaftan elevated by an ochre silk pocket tassel, matching yellow Fila cap, and diagonal color-blocked hem.',
  },
  {
    id: 'kaftan-sovereign-gold-cape',
    code: '06',
    name: 'Sovereign Gold Cape Kaftan',
    silhouette: 'Couture Kaftan w/ Asymmetric Cape',
    palette: 'Burnished Gold · Obsidian Pinstripe',
    priceGHS: 1450,
    sizes: ['S', 'M', 'L', 'XL', 'CUSTOM'],
    image: '/assets/atelier-kaftans/kaftan-sovereign-gold-cape.webp',
    story:
      'Commanding golden-ochre two-piece kaftan crowned with a flowing diagonally pinstriped asymmetric cape — sculpted for weddings and galas.',
  },
];

export const GROOMSMEN_PROOF = {
  title: 'Wedding Parties & Groomsmen',
  subtitle: 'Custom Embroidered Kaftans & Matching Caps Tailored for Your Entire Wedding Party',
  image: '/assets/reviews/groomsmen-studio-kente-campaign.webp',
};

// Transparent Headwear Pedestal (6 Trucker Caps + 1 Bucket Hat)
export const HEADWEAR_PEDESTAL = [
  {
    id: 'cap-red',
    shortLabel: 'CRIMSON',
    name: 'Footprint Trucker Cap — Crimson',
    style: 'Structured Foam · Breathable Mesh',
    colorHex: '#C61C1C',
    priceGHS: 150,
    image: '/assets/caps/cap-trucker-red.webp',
  },
  {
    id: 'cap-black',
    shortLabel: 'OBSIDIAN',
    name: 'Footprint Trucker Cap — Obsidian',
    style: 'Structured Foam · Breathable Mesh',
    colorHex: '#181818',
    priceGHS: 150,
    image: '/assets/caps/cap-trucker-black.webp',
  },
  {
    id: 'cap-navy',
    shortLabel: 'NAVY',
    name: 'Footprint Trucker Cap — Deep Navy',
    style: 'Structured Foam · Breathable Mesh',
    colorHex: '#1E2D52',
    priceGHS: 150,
    image: '/assets/caps/cap-trucker-navy.webp',
  },
  {
    id: 'cap-burgundy',
    shortLabel: 'WINE',
    name: 'Footprint Trucker Cap — Wine',
    style: 'Structured Foam · Breathable Mesh',
    colorHex: '#7A1C2B',
    priceGHS: 150,
    image: '/assets/caps/cap-trucker-burgundy.webp',
  },
  {
    id: 'cap-green',
    shortLabel: 'EMERALD',
    name: 'Footprint Trucker Cap — Emerald',
    style: 'Structured Foam · Breathable Mesh',
    colorHex: '#0F8A47',
    priceGHS: 150,
    image: '/assets/caps/cap-trucker-green.webp',
  },
  {
    id: 'cap-royal',
    shortLabel: 'COBALT',
    name: 'Footprint Trucker Cap — Cobalt',
    style: 'Structured Foam · Breathable Mesh',
    colorHex: '#2853A8',
    priceGHS: 150,
    image: '/assets/caps/cap-trucker-royal.webp',
  },
  {
    id: 'cap-bucket-obsidian',
    shortLabel: 'BUCKET HAT',
    name: 'Footprint Bucket Hat — Obsidian',
    style: 'Heavyweight Twill · White Embroidery',
    colorHex: '#0E0E0E',
    isBucket: true,
    priceGHS: 150,
    image: '/assets/caps/cap-bucket-black.webp',
  },
];

export const CAP_EDITORIAL_FEATURE = '/assets/caps/cap-black-editorial-hand.webp';

// 6 New Frameless Transparent Streetwear Drops
export const STREETWEAR_DROPS = [
  {
    id: 'sw-denim-short-set',
    name: 'Light-Wash Denim Resort Set',
    category: 'Shirt · Shorts · Crossbody',
    priceGHS: 1350,
    sizes: ['S', 'M', 'L', 'XL'],
    image: '/assets/streetwear/sw-denim-shorts-model.webp',
  },
  {
    id: 'sw-colorblock-sky-jacket',
    name: 'Obsidian & Sky Colorblock Jacket',
    category: 'Statement Outerwear',
    priceGHS: 1450,
    sizes: ['S', 'M', 'L', 'XL'],
    image: '/assets/streetwear/sw-colorblock-sky-jacket.webp',
  },
  {
    id: 'sw-wide-raw-denim',
    name: 'Wide-Leg Contrast-Stitch Jeans',
    category: 'Raw Indigo Denim',
    priceGHS: 900,
    sizes: ['S', 'M', 'L', 'XL'],
    image: '/assets/streetwear/sw-wide-raw-denim-trousers.webp',
  },
  {
    id: 'sw-khaki-slit-cargos',
    name: 'Flared Ankle-Slit Cargo Trousers',
    category: 'Warm Khaki Twill',
    priceGHS: 850,
    sizes: ['S', 'M', 'L', 'XL'],
    image: '/assets/streetwear/sw-khaki-slit-cargos.webp',
  },
  {
    id: 'sw-strapped-denim-vest',
    name: 'Contrast-Stitch Strapped Vest',
    category: 'Black Raw Denim',
    priceGHS: 950,
    sizes: ['S', 'M', 'L', 'XL'],
    image: '/assets/streetwear/sw-strapped-denim-vest.webp',
  },
  {
    id: 'sw-button-culottes',
    name: 'PIECES Button Denim Culottes',
    category: 'Hand-Embellished Denim',
    priceGHS: 1100,
    sizes: ['S', 'M', 'L', 'XL'],
    image: '/assets/streetwear/sw-button-denim-culottes.webp',
  },
];

// 4 Matching-Pose Looks for the Interactive "Live Wardrobe Morph" Fitting Stage
export const RESORT_MORPH_SETS = [
  {
    id: 'morph-black-floral',
    shortLabel: 'BLACK FLORAL',
    swatchHex: '#171615',
    accentHex: '#E0248A',
    name: 'Obsidian Vivid-Floral Crochet Co-ord',
    subtitle: 'Open-Knit Embroidered Shirt & Drawstring Trousers',
    priceGHS: 950,
    sizes: ['S', 'M', 'L', 'XL'],
    image: '/assets/ready-to-wear/mockups/morph-black-vivid-floral.webp',
    flatlay: '/assets/ready-to-wear/coord-floral-crochet-black-pink.webp',
  },
  {
    id: 'morph-purple-floral',
    shortLabel: 'PURPLE FLORAL',
    swatchHex: '#56218A',
    accentHex: '#C5C7F2',
    name: 'Lavender Eyelet & Royal Purple Co-ord',
    subtitle: 'Floral Eyelet Camp Shirt & Ribbed Purple Trousers',
    priceGHS: 950,
    sizes: ['S', 'M', 'L', 'XL'],
    image: '/assets/ready-to-wear/mockups/morph-lavender-purple-floral.webp',
    flatlay: '/assets/ready-to-wear/coord-floral-crochet-lavender-purple.webp',
  },
  {
    id: 'morph-crimson-polo',
    shortLabel: 'CRIMSON POLO',
    swatchHex: '#B61A24',
    accentHex: '#151515',
    name: 'Crimson & Black Striped Knit Co-ord',
    subtitle: 'Textured Twin-Stripe Polo & Relaxed Black Trousers',
    priceGHS: 850,
    sizes: ['S', 'M', 'L', 'XL'],
    image: '/assets/ready-to-wear/mockups/morph-crimson-black-polo.webp',
    flatlay: '/assets/ready-to-wear/coord-striped-polo-burgundy-black.webp',
  },
  {
    id: 'morph-sky-waffle',
    shortLabel: 'SKY WAFFLE',
    swatchHex: '#5A9BD4',
    accentHex: '#1D2948',
    name: 'Sky-Blue Waffle V-Neck Stripe Co-ord',
    subtitle: 'Waffle Knit Sleeve-Stripe Top & Matching Trousers',
    priceGHS: 850,
    sizes: ['S', 'M', 'L', 'XL'],
    image: '/assets/ready-to-wear/mockups/morph-sky-blue-waffle.webp',
    flatlay: '/assets/ready-to-wear/coord-waffle-vneck-sky-blue.webp',
  },
];

export const RESORT_EDITS = [
  {
    id: 'rtw-forest-crochet',
    name: 'Forest Floral Crochet Co-ord',
    subtitle: 'Open-Knit Camp Shirt & Ribbed Trousers',
    priceGHS: 950,
    sizes: ['S', 'M', 'L', 'XL'],
    image: '/assets/ready-to-wear/mockups/mockup-floral-crochet-forest-green.webp',
    flatlay: '/assets/ready-to-wear/coord-floral-crochet-forest-green.webp',
  },
  {
    id: 'rtw-white-espresso-halfzip',
    name: 'Espresso Striped Half-Zip Co-ord',
    subtitle: 'Textured Knit Polo & Relaxed Trousers',
    priceGHS: 850,
    sizes: ['S', 'M', 'L', 'XL'],
    image: '/assets/ready-to-wear/mockups/mockup-striped-halfzip-white-brown.webp',
    flatlay: '/assets/ready-to-wear/coord-striped-halfzip-white-brown.webp',
  },
];

export const SIGNATURE_STYLING = {
  id: 'rtw-ivory-tailored',
  name: 'Designed & Styled — Ivory 2-Piece',
  subtitle: 'Relaxed Tailored Long-Sleeve & Wide Trousers',
  priceGHS: 1200,
  sizes: ['S', 'M', 'L', 'XL'],
  image: '/assets/ready-to-wear/rtw-ivory-tailored-twopiece-editorial.webp',
  btsVideo: '/assets/videos/reel-personal-styling-onset.mp4',
};

// 5 Clean 9:16 Vertical Studio & Client Reels ("In Motion" Section)
export const STUDIO_REELS = [
  {
    id: 'reel-safetypin',
    tag: 'CLOSER LOOK',
    title: 'UNFOLDING Safety-Pin Denim',
    caption: 'Raw indigo overshirt with silver safety-pin details in our Accra studio.',
    video: '/assets/videos/reel-unfolding-safetypin-studio.mp4',
    ctaLabel: 'SHOP UNFOLDING',
    ctaHref: '#lookbook',
  },
  {
    id: 'reel-atelier-bts',
    tag: 'IN THE STUDIO',
    title: 'Handcrafted in Accra',
    caption: 'Our signature striped layered vest coming together on the studio form.',
    video: '/assets/videos/reel-atelier-woven-tabard-bts.mp4',
    ctaLabel: 'BROWSE THE RAIL',
    ctaHref: '#the-rail',
  },
  {
    id: 'reel-styling-onset',
    tag: 'PERSONAL STYLING',
    title: 'Live Styling Session',
    caption: 'Behind the scenes pinning and styling a custom Ankara look on set.',
    video: '/assets/videos/reel-personal-styling-onset.mp4',
    ctaLabel: 'BOOK STYLING',
    whatsappText: 'Hello Mz-Khandies! I saw your styling video and would love to book a Personal Styling session.',
  },
  {
    id: 'reel-client-fitting',
    tag: 'CLIENT FITTING',
    title: 'PIECES OF ME Try-On',
    caption: 'A client trying on the Piped-Yoke button denim jacket during a private fitting.',
    video: '/assets/videos/reel-pom-private-fitting.mp4',
    ctaLabel: 'SHOP THIS JACKET',
    ctaHref: '#the-rail',
  },
  {
    id: 'reel-red-carpet',
    tag: 'RED CARPET',
    title: 'Custom Patchwork Jacket',
    caption: 'Spotted in a custom cream patchwork jacket at a live event in Accra.',
    video: '/assets/videos/reel-red-carpet-patchwork.mp4',
    ctaLabel: 'REQUEST CUSTOM PIECE',
    whatsappText: 'Hello Mz-Khandies! I loved the cream patchwork jacket from your video. Can we order a custom piece like this?',
  },
];

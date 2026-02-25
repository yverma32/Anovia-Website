/**
 * Seed script — adds dummy candle products to Firestore.
 * Run: node scripts/seed-products.mjs
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, Timestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyC2LrgxwqotZ7J0AlDMAyOHZ_MQ7gTF7Wk',
  authDomain: 'anovia-candles.firebaseapp.com',
  projectId: 'anovia-candles',
  storageBucket: 'anovia-candles.firebasestorage.app',
  messagingSenderId: '949634109105',
  appId: '1:949634109105:web:54fe81c49545c3b121dc90',
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const now = Timestamp.now();

const products = [
  // ──── Scented Candles ────
  {
    name: 'French Lavender Dream',
    description:
      'Transport yourself to the lavender fields of Provence. This soothing candle blends pure lavender essential oil with subtle hints of vanilla and chamomile for the ultimate relaxation experience.',
    price: 499,
    discountedPrice: 399,
    category: 'Scented Candles',
    stock: 45,
    images: [
      'https://images.unsplash.com/photo-1602607616315-78150f481edd?w=800&q=80',
    ],
    thumbnail:
      'https://images.unsplash.com/photo-1602607616315-78150f481edd?w=400&q=80',
    weight: '200g',
    burn_time: '40+ hours',
    scent: 'Lavender & Vanilla',
    ingredients: '100% Natural Soy Wax, Lavender Essential Oil, Cotton Wick',
    tags: ['lavender', 'relaxing', 'bedroom', 'soy', 'bestseller'],
    rating: 4.8,
    reviewCount: 124,
    isActive: true,
    isDeleted: false,
  },
  {
    name: 'Midnight Rose',
    description:
      'A romantic blend of Damask rose, oud wood, and a whisper of black pepper. The deep floral scent creates an intimate, captivating atmosphere perfect for evenings.',
    price: 599,
    discountedPrice: null,
    category: 'Scented Candles',
    stock: 30,
    images: [
      'https://images.unsplash.com/photo-1572726738832-bd13b1653ffd?w=800&q=80',
    ],
    thumbnail:
      'https://images.unsplash.com/photo-1572726738832-bd13b1653ffd?w=400&q=80',
    weight: '250g',
    burn_time: '50+ hours',
    scent: 'Rose & Oud',
    ingredients: '100% Natural Soy Wax, Rose Absolute, Oud Wood, Cotton Wick',
    tags: ['rose', 'romantic', 'floral', 'evening', 'premium'],
    rating: 4.9,
    reviewCount: 89,
    isActive: true,
    isDeleted: false,
  },
  {
    name: 'Citrus Grove',
    description:
      'Energize your mornings with a zesty burst of Sicilian lemon, blood orange, and grapefruit. A vibrant, uplifting candle that fills your room with sunshine.',
    price: 349,
    discountedPrice: 299,
    category: 'Scented Candles',
    stock: 60,
    images: [
      'https://images.unsplash.com/photo-1608181831718-2501a78af0cc?w=800&q=80',
    ],
    thumbnail:
      'https://images.unsplash.com/photo-1608181831718-2501a78af0cc?w=400&q=80',
    weight: '180g',
    burn_time: '35+ hours',
    scent: 'Lemon & Orange',
    ingredients: '100% Natural Soy Wax, Citrus Essential Oils, Cotton Wick',
    tags: ['citrus', 'energy', 'fresh', 'morning', 'kitchen'],
    rating: 4.6,
    reviewCount: 67,
    isActive: true,
    isDeleted: false,
  },

  // ──── Luxury Candles ────
  {
    name: 'Noir Velvet',
    description:
      'Our signature luxury candle in a hand-blown black glass vessel. Notes of dark amber, sandalwood, and tonka bean create an opulent, enveloping warmth. A statement piece for refined spaces.',
    price: 1299,
    discountedPrice: 999,
    category: 'Luxury Candles',
    stock: 15,
    images: [
      'https://images.unsplash.com/photo-1603006905003-be475563bc59?w=800&q=80',
    ],
    thumbnail:
      'https://images.unsplash.com/photo-1603006905003-be475563bc59?w=400&q=80',
    weight: '400g',
    burn_time: '80+ hours',
    scent: 'Amber & Sandalwood',
    ingredients: 'Premium Soy-Coconut Wax Blend, Amber, Sandalwood, Wooden Wick',
    tags: ['luxury', 'amber', 'premium', 'gift', 'signature'],
    rating: 5.0,
    reviewCount: 42,
    isActive: true,
    isDeleted: false,
  },
  {
    name: 'Golden Hour',
    description:
      'Inspired by the warm glow of sunset. Italian bergamot meets golden amber and a touch of white musk in this exquisite 3-wick luxury candle with a brass lid.',
    price: 1499,
    discountedPrice: null,
    category: 'Luxury Candles',
    stock: 10,
    images: [
      'https://images.unsplash.com/photo-1616401776160-e39a7486c948?w=800&q=80',
    ],
    thumbnail:
      'https://images.unsplash.com/photo-1616401776160-e39a7486c948?w=400&q=80',
    weight: '500g',
    burn_time: '90+ hours',
    scent: 'Bergamot & Amber',
    ingredients: 'Premium Soy-Coconut Blend, Bergamot Oil, Amber, 3 Cotton Wicks',
    tags: ['luxury', 'bergamot', '3-wick', 'statement', 'living room'],
    rating: 4.9,
    reviewCount: 31,
    isActive: true,
    isDeleted: false,
  },

  // ──── Home Fragrance ────
  {
    name: 'Warm Fireside',
    description:
      'Curl up with the comforting scent of crackling firewood, smoky cedar, and sweet vanilla. This cozy candle makes any room feel like a cabin retreat.',
    price: 449,
    discountedPrice: null,
    category: 'Home Fragrance',
    stock: 35,
    images: [
      'https://images.unsplash.com/photo-1574263867128-a3d5c1b1decc?w=800&q=80',
    ],
    thumbnail:
      'https://images.unsplash.com/photo-1574263867128-a3d5c1b1decc?w=400&q=80',
    weight: '220g',
    burn_time: '45+ hours',
    scent: 'Cedarwood & Vanilla',
    ingredients: '100% Natural Soy Wax, Cedarwood Oil, Vanilla, Cotton Wick',
    tags: ['cozy', 'winter', 'fireside', 'living room', 'cedar'],
    rating: 4.7,
    reviewCount: 98,
    isActive: true,
    isDeleted: false,
  },
  {
    name: 'Ocean Breeze',
    description:
      'Bring the seaside home with crisp sea salt, driftwood, and white jasmine. A clean, breezy candle that opens up any space with a breath of fresh coastal air.',
    price: 399,
    discountedPrice: 349,
    category: 'Home Fragrance',
    stock: 50,
    images: [
      'https://images.unsplash.com/photo-1636684942285-ac0aade0a0e7?w=800&q=80',
    ],
    thumbnail:
      'https://images.unsplash.com/photo-1636684942285-ac0aade0a0e7?w=400&q=80',
    weight: '200g',
    burn_time: '40+ hours',
    scent: 'Sea Salt & Jasmine',
    ingredients: '100% Natural Soy Wax, Marine Fragrance, Jasmine, Cotton Wick',
    tags: ['fresh', 'ocean', 'bathroom', 'clean', 'summer'],
    rating: 4.5,
    reviewCount: 73,
    isActive: true,
    isDeleted: false,
  },

  // ──── Aromatherapy ────
  {
    name: 'Eucalyptus Zen',
    description:
      'Clear your mind and breathe deep. Pure eucalyptus and peppermint essential oils create a spa-like atmosphere that relieves stress and promotes focus.',
    price: 549,
    discountedPrice: null,
    category: 'Aromatherapy',
    stock: 25,
    images: [
      'https://images.unsplash.com/photo-1599446220726-e2db17e50f34?w=800&q=80',
    ],
    thumbnail:
      'https://images.unsplash.com/photo-1599446220726-e2db17e50f34?w=400&q=80',
    weight: '200g',
    burn_time: '40+ hours',
    scent: 'Eucalyptus & Peppermint',
    ingredients: '100% Natural Soy Wax, Eucalyptus & Peppermint EOs, Cotton Wick',
    tags: ['aromatherapy', 'eucalyptus', 'spa', 'focus', 'wellness'],
    rating: 4.8,
    reviewCount: 56,
    isActive: true,
    isDeleted: false,
  },
  {
    name: 'Calm & Restore',
    description:
      'A therapeutic blend of ylang-ylang, frankincense, and sweet orange designed to melt away tension. Light it before meditation or a warm bath for deep relaxation.',
    price: 549,
    discountedPrice: 449,
    category: 'Aromatherapy',
    stock: 20,
    images: [
      'https://images.unsplash.com/photo-1611080541599-8c6dbde4bc4a?w=800&q=80',
    ],
    thumbnail:
      'https://images.unsplash.com/photo-1611080541599-8c6dbde4bc4a?w=400&q=80',
    weight: '200g',
    burn_time: '40+ hours',
    scent: 'Ylang-Ylang & Frankincense',
    ingredients: '100% Natural Soy Wax, Ylang-Ylang, Frankincense, Orange EOs',
    tags: ['aromatherapy', 'meditation', 'calming', 'bath', 'wellness'],
    rating: 4.7,
    reviewCount: 41,
    isActive: true,
    isDeleted: false,
  },

  // ──── Seasonal ────
  {
    name: 'Spiced Pumpkin',
    description:
      'Embrace autumn with this rich blend of pumpkin, cinnamon, nutmeg, and clove. A seasonal favorite that fills your home with warmth and festive cheer.',
    price: 449,
    discountedPrice: null,
    category: 'Seasonal',
    stock: 40,
    images: [
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80',
    ],
    thumbnail:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80',
    weight: '220g',
    burn_time: '45+ hours',
    scent: 'Pumpkin & Cinnamon',
    ingredients: '100% Natural Soy Wax, Pumpkin Spice Fragrance, Cotton Wick',
    tags: ['seasonal', 'autumn', 'pumpkin', 'spice', 'festive'],
    rating: 4.6,
    reviewCount: 88,
    isActive: true,
    isDeleted: false,
  },
  {
    name: 'Winter Wonderland',
    description:
      'Frosted pine needles, crisp winter air, and a hint of peppermint candy. This festive candle brings the magic of a snowy evening indoors.',
    price: 499,
    discountedPrice: 399,
    category: 'Seasonal',
    stock: 30,
    images: [
      'https://images.unsplash.com/photo-1543589077-47d81606c1bf?w=800&q=80',
    ],
    thumbnail:
      'https://images.unsplash.com/photo-1543589077-47d81606c1bf?w=400&q=80',
    weight: '250g',
    burn_time: '50+ hours',
    scent: 'Pine & Peppermint',
    ingredients: '100% Natural Soy Wax, Pine, Peppermint, Cotton Wick',
    tags: ['seasonal', 'winter', 'christmas', 'pine', 'festive'],
    rating: 4.8,
    reviewCount: 65,
    isActive: true,
    isDeleted: false,
  },

  // ──── Gift Sets ────
  {
    name: 'The Essentials Trio',
    description:
      'Three mini candles in an elegant gift box — Lavender Dream, Citrus Grove, and Warm Fireside. The perfect introduction to Anovia or a thoughtful gift for candle lovers.',
    price: 899,
    discountedPrice: 749,
    category: 'Gift Sets',
    stock: 20,
    images: [
      'https://images.unsplash.com/photo-1602523069614-d41e92ecb80d?w=800&q=80',
    ],
    thumbnail:
      'https://images.unsplash.com/photo-1602523069614-d41e92ecb80d?w=400&q=80',
    weight: '3 × 100g',
    burn_time: '3 × 20+ hours',
    scent: 'Lavender, Citrus, Fireside',
    ingredients: '100% Natural Soy Wax, Essential Oils, Cotton Wicks',
    tags: ['gift', 'set', 'trio', 'bestseller', 'birthday', 'diwali'],
    rating: 4.9,
    reviewCount: 112,
    isActive: true,
    isDeleted: false,
  },
  {
    name: 'Luxury Noir Gift Box',
    description:
      'Our premium gift experience. One full-size Noir Velvet candle paired with a brass wick trimmer and snuffer, all presented in a velvet-lined magnetic box.',
    price: 1999,
    discountedPrice: 1699,
    category: 'Gift Sets',
    stock: 8,
    images: [
      'https://images.unsplash.com/photo-1605651531144-51381895e23a?w=800&q=80',
    ],
    thumbnail:
      'https://images.unsplash.com/photo-1605651531144-51381895e23a?w=400&q=80',
    weight: '400g + accessories',
    burn_time: '80+ hours',
    scent: 'Amber & Sandalwood',
    ingredients: 'Premium Soy-Coconut Wax, Amber, Sandalwood, Wooden Wick',
    tags: ['gift', 'luxury', 'premium', 'wedding', 'anniversary', 'corporate'],
    rating: 5.0,
    reviewCount: 27,
    isActive: true,
    isDeleted: false,
  },
];

async function seed() {
  console.log('🕯️  Seeding products to Firestore...\n');

  for (let i = 0; i < products.length; i++) {
    const product = products[i];
    const docRef = doc(collection(db, 'products'));

    await setDoc(docRef, {
      ...product,
      id: docRef.id,
      createdAt: now,
      updatedAt: now,
    });

    console.log(`  ✅ [${i + 1}/${products.length}] ${product.name} (${product.category})`);
  }

  console.log(`\n🎉 Done! ${products.length} products seeded successfully.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});

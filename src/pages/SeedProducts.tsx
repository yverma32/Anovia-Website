import React, { useState } from 'react';
import { collection, doc, setDoc, Timestamp, getDocs, query, where } from 'firebase/firestore';
import { db } from '../services/firebase/config';
import { Button } from '../components/common';
import { Flame, CheckCircle, AlertTriangle, Loader2 } from 'lucide-react';

const SEED_PRODUCTS = [
  // ──── Scented Candles ────
  {
    name: 'French Lavender Dream',
    description:
      'Transport yourself to the lavender fields of Provence. This soothing candle blends pure lavender essential oil with subtle hints of vanilla and chamomile for the ultimate relaxation experience.',
    price: 499,
    discountedPrice: 399,
    category: 'Scented Candles',
    stock: 45,
    images: ['https://images.pexels.com/photos/3270223/pexels-photo-3270223.jpeg?auto=compress&cs=tinysrgb&w=800'],
    thumbnail: 'https://images.pexels.com/photos/3270223/pexels-photo-3270223.jpeg?auto=compress&cs=tinysrgb&w=400',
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
    discountedPrice: undefined,
    category: 'Scented Candles',
    stock: 30,
    images: ['https://images.pexels.com/photos/6621462/pexels-photo-6621462.jpeg?auto=compress&cs=tinysrgb&w=800'],
    thumbnail: 'https://images.pexels.com/photos/6621462/pexels-photo-6621462.jpeg?auto=compress&cs=tinysrgb&w=400',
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
    images: ['https://images.pexels.com/photos/4195325/pexels-photo-4195325.jpeg?auto=compress&cs=tinysrgb&w=800'],
    thumbnail: 'https://images.pexels.com/photos/4195325/pexels-photo-4195325.jpeg?auto=compress&cs=tinysrgb&w=400',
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
    images: ['https://images.pexels.com/photos/4203094/pexels-photo-4203094.jpeg?auto=compress&cs=tinysrgb&w=800'],
    thumbnail: 'https://images.pexels.com/photos/4203094/pexels-photo-4203094.jpeg?auto=compress&cs=tinysrgb&w=400',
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
    discountedPrice: undefined,
    category: 'Luxury Candles',
    stock: 10,
    images: ['https://images.pexels.com/photos/6620774/pexels-photo-6620774.jpeg?auto=compress&cs=tinysrgb&w=800'],
    thumbnail: 'https://images.pexels.com/photos/6620774/pexels-photo-6620774.jpeg?auto=compress&cs=tinysrgb&w=400',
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
    discountedPrice: undefined,
    category: 'Home Fragrance',
    stock: 35,
    images: ['https://images.pexels.com/photos/4202926/pexels-photo-4202926.jpeg?auto=compress&cs=tinysrgb&w=800'],
    thumbnail: 'https://images.pexels.com/photos/4202926/pexels-photo-4202926.jpeg?auto=compress&cs=tinysrgb&w=400',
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
    images: ['https://images.pexels.com/photos/3059609/pexels-photo-3059609.jpeg?auto=compress&cs=tinysrgb&w=800'],
    thumbnail: 'https://images.pexels.com/photos/3059609/pexels-photo-3059609.jpeg?auto=compress&cs=tinysrgb&w=400',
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
    discountedPrice: undefined,
    category: 'Aromatherapy',
    stock: 25,
    images: ['https://images.pexels.com/photos/4202325/pexels-photo-4202325.jpeg?auto=compress&cs=tinysrgb&w=800'],
    thumbnail: 'https://images.pexels.com/photos/4202325/pexels-photo-4202325.jpeg?auto=compress&cs=tinysrgb&w=400',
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
    images: ['https://images.pexels.com/photos/6621472/pexels-photo-6621472.jpeg?auto=compress&cs=tinysrgb&w=800'],
    thumbnail: 'https://images.pexels.com/photos/6621472/pexels-photo-6621472.jpeg?auto=compress&cs=tinysrgb&w=400',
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
    discountedPrice: undefined,
    category: 'Seasonal',
    stock: 40,
    images: ['https://images.pexels.com/photos/7260253/pexels-photo-7260253.jpeg?auto=compress&cs=tinysrgb&w=800'],
    thumbnail: 'https://images.pexels.com/photos/7260253/pexels-photo-7260253.jpeg?auto=compress&cs=tinysrgb&w=400',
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
    images: ['https://images.pexels.com/photos/4207785/pexels-photo-4207785.jpeg?auto=compress&cs=tinysrgb&w=800'],
    thumbnail: 'https://images.pexels.com/photos/4207785/pexels-photo-4207785.jpeg?auto=compress&cs=tinysrgb&w=400',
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
    images: ['https://images.pexels.com/photos/3822843/pexels-photo-3822843.jpeg?auto=compress&cs=tinysrgb&w=800'],
    thumbnail: 'https://images.pexels.com/photos/3822843/pexels-photo-3822843.jpeg?auto=compress&cs=tinysrgb&w=400',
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
    images: ['https://images.pexels.com/photos/1603898/pexels-photo-1603898.jpeg?auto=compress&cs=tinysrgb&w=800'],
    thumbnail: 'https://images.pexels.com/photos/1603898/pexels-photo-1603898.jpeg?auto=compress&cs=tinysrgb&w=400',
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

const SeedPage: React.FC = () => {
  const [status, setStatus] = useState<'idle' | 'seeding' | 'done' | 'error'>('idle');
  const [log, setLog] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);

  const addLog = (msg: string) => setLog((prev) => [...prev, msg]);

  const handleSeed = async () => {
    setStatus('seeding');
    setLog([]);
    setProgress(0);

    try {
      // Check if products already exist
      const existing = await getDocs(query(collection(db, 'products'), where('isActive', '==', true)));
      if (existing.size > 0) {
        addLog(`⚠️  Found ${existing.size} existing products.`);
        addLog('Proceeding to add new products...');
      }

      const now = Timestamp.now();

      for (let i = 0; i < SEED_PRODUCTS.length; i++) {
        const product = SEED_PRODUCTS[i];
        const docRef = doc(collection(db, 'products'));

        const productData: Record<string, unknown> = {
          ...product,
          id: docRef.id,
          createdAt: now,
          updatedAt: now,
        };

        // Remove undefined fields
        Object.keys(productData).forEach((key) => {
          if (productData[key] === undefined) delete productData[key];
        });

        await setDoc(docRef, productData);

        addLog(`✅ [${i + 1}/${SEED_PRODUCTS.length}] ${product.name}`);
        setProgress(((i + 1) / SEED_PRODUCTS.length) * 100);
      }

      addLog(`\n🎉 Done! ${SEED_PRODUCTS.length} products seeded successfully.`);
      setStatus('done');
    } catch (err: any) {
      addLog(`\n❌ Error: ${err.message}`);
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-primary-950 py-16">
      <div className="container-custom max-w-2xl">
        <div className="text-center mb-10">
          <Flame size={36} className="text-accent-500 mx-auto mb-4" />
          <h1 className="font-serif text-3xl font-bold text-white mb-2">Seed Products</h1>
          <p className="text-primary-400 text-sm">
            Add {SEED_PRODUCTS.length} dummy candle products to Firestore
          </p>
        </div>

        <div className="bg-primary-900/60 backdrop-blur-sm border border-primary-800/50 rounded-2xl p-8">
          {status === 'idle' && (
            <div className="text-center">
              <p className="text-primary-300 mb-6">
                This will add {SEED_PRODUCTS.length} products across all 6 categories with Unsplash
                images, pricing, ratings, and descriptions.
              </p>
              <Button variant="accent" size="lg" onClick={handleSeed}>
                Seed Products
              </Button>
            </div>
          )}

          {status === 'seeding' && (
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Loader2 size={18} className="text-accent-500 animate-spin" />
                <p className="text-primary-300 text-sm">Seeding products...</p>
              </div>
              <div className="w-full bg-primary-800 rounded-full h-2 mb-6">
                <div
                  className="bg-accent-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {status === 'done' && (
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle size={18} className="text-green-400" />
              <p className="text-green-400 text-sm font-medium">All products seeded successfully!</p>
            </div>
          )}

          {status === 'error' && (
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle size={18} className="text-red-400" />
              <p className="text-red-400 text-sm font-medium">Seeding failed. Check log below.</p>
            </div>
          )}

          {log.length > 0 && (
            <div className="bg-primary-950 rounded-xl p-4 mt-4 max-h-80 overflow-y-auto font-mono text-xs leading-relaxed text-primary-400">
              {log.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
          )}

          {(status === 'done' || status === 'error') && (
            <div className="flex gap-3 mt-6">
              <Button
                variant="accent"
                size="md"
                onClick={() => (window.location.href = '/shop')}
              >
                View Shop
              </Button>
              <Button
                variant="secondary"
                size="md"
                className="!bg-transparent !border-primary-700 !text-primary-300 hover:!bg-primary-800"
                onClick={() => {
                  setStatus('idle');
                  setLog([]);
                  setProgress(0);
                }}
              >
                Seed Again
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SeedPage;

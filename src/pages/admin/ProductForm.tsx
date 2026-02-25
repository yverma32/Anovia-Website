import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Upload,
  X,
  Image as ImageIcon,
  Save,
  Loader2,
  Trash2,
  Star,
  FolderOpen,
} from 'lucide-react';
import { ROUTES, PRODUCT_CATEGORIES } from '../../constants';
import {
  createProduct,
  updateProduct,
  getProductById,
  uploadProductImage,
} from '../../services/products/productService';
import { storage } from '../../services/firebase/config';
import { ref, listAll, getDownloadURL } from 'firebase/storage';
import { formatCurrency } from '../../utils/helpers';
import type { Product } from '../../types';
import toast from 'react-hot-toast';

/* ── Types ── */
interface ProductFormData {
  name: string;
  description: string;
  price: string;
  discountedPrice: string;
  category: string;
  stock: string;
  weight: string;
  burn_time: string;
  scent: string;
  ingredients: string;
  tags: string;
  isActive: boolean;
}

const emptyForm: ProductFormData = {
  name: '',
  description: '',
  price: '',
  discountedPrice: '',
  category: '',
  stock: '0',
  weight: '',
  burn_time: '',
  scent: '',
  ingredients: '',
  tags: '',
  isActive: true,
};

/* ====================================================================== */

const AdminProductForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isEdit = !!id;

  const [form, setForm] = useState<ProductFormData>(emptyForm);
  const [images, setImages] = useState<string[]>([]);
  const [thumbnail, setThumbnail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Firebase Storage browser
  const [showStorageBrowser, setShowStorageBrowser] = useState(false);
  const [storagePath, setStoragePath] = useState('');
  const [storageItems, setStorageItems] = useState<{ name: string; fullPath: string; isFolder: boolean; url?: string }[]>([]);
  const [storageLoading, setStorageLoading] = useState(false);

  // Temp product ID for file uploads (new products)
  const [tempProductId] = useState(() => `prod_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
  const productId = id || tempProductId;

  /* ── Load existing product ── */
  useEffect(() => {
    if (!id) return;
    const load = async () => {
      try {
        setIsLoading(true);
        const p = await getProductById(id);
        setForm({
          name: p.name,
          description: p.description,
          price: String(p.price),
          discountedPrice: p.discountedPrice ? String(p.discountedPrice) : '',
          category: p.category,
          stock: String(p.stock),
          weight: p.weight || '',
          burn_time: p.burn_time || '',
          scent: p.scent || '',
          ingredients: p.ingredients || '',
          tags: p.tags?.join(', ') || '',
          isActive: p.isActive,
        });
        setImages(p.images || []);
        setThumbnail(p.thumbnail || (p.images?.[0] ?? ''));
      } catch {
        toast.error('Product not found');
        navigate(ROUTES.ADMIN.PRODUCTS);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [id, navigate]);

  /* ── Form helpers ── */
  const updateField = (field: keyof ProductFormData, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  /* ── Image Upload (local file) ── */
  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      const urls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.type.startsWith('image/')) continue;
        const url = await uploadProductImage(file, productId);
        urls.push(url);
      }
      setImages((prev) => [...prev, ...urls]);
      if (!thumbnail && urls.length > 0) setThumbnail(urls[0]);
      toast.success(`${urls.length} image${urls.length > 1 ? 's' : ''} uploaded`);
    } catch {
      toast.error('Failed to upload images');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeImage = (url: string) => {
    setImages((prev) => prev.filter((u) => u !== url));
    if (thumbnail === url) setThumbnail(images.find((u) => u !== url) || '');
  };

  /* ── Firebase Storage Browser ── */
  const browseStorage = async (path: string) => {
    setStorageLoading(true);
    setStoragePath(path);
    try {
      const listRef = ref(storage, path || '/');
      const result = await listAll(listRef);
      const items: { name: string; fullPath: string; isFolder: boolean; url?: string }[] = [];

      // Folders
      for (const prefix of result.prefixes) {
        items.push({ name: prefix.name + '/', fullPath: prefix.fullPath, isFolder: true });
      }

      // Files (get download URLs for images)
      for (const item of result.items) {
        const isImage = /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(item.name);
        let url: string | undefined;
        if (isImage) {
          try {
            url = await getDownloadURL(item);
          } catch {
            // skip if can't get URL
          }
        }
        items.push({ name: item.name, fullPath: item.fullPath, isFolder: false, url });
      }

      setStorageItems(items);
    } catch (err) {
      console.error('Storage browse error:', err);
      toast.error('Failed to browse storage. Make sure Firebase Storage is enabled.');
      setStorageItems([]);
    } finally {
      setStorageLoading(false);
    }
  };

  const openStorageBrowser = () => {
    setShowStorageBrowser(true);
    browseStorage('');
  };

  const selectStorageImage = (url: string) => {
    if (!images.includes(url)) {
      setImages((prev) => [...prev, url]);
      if (!thumbnail) setThumbnail(url);
      toast.success('Image added');
    } else {
      toast('Image already added', { icon: 'ℹ️' });
    }
  };

  /* ── Save Product ── */
  const handleSave = async () => {
    // Validation
    if (!form.name.trim()) { toast.error('Product name is required'); return; }
    if (!form.price || Number(form.price) <= 0) { toast.error('Valid price is required'); return; }
    if (!form.category) { toast.error('Category is required'); return; }
    if (images.length === 0) { toast.error('At least one image is required'); return; }

    setIsSaving(true);
    try {
      const productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        discountedPrice: form.discountedPrice ? Number(form.discountedPrice) : undefined,
        category: form.category,
        stock: Number(form.stock) || 0,
        images,
        thumbnail: thumbnail || images[0],
        weight: form.weight || undefined,
        burn_time: form.burn_time || undefined,
        scent: form.scent || undefined,
        ingredients: form.ingredients || undefined,
        tags: form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
        isActive: form.isActive,
        isDeleted: false,
        rating: undefined,
        reviewCount: undefined,
      };

      if (isEdit && id) {
        await updateProduct(id, productData);
        toast.success('Product updated');
      } else {
        await createProduct(productData);
        toast.success('Product created');
      }
      navigate(ROUTES.ADMIN.PRODUCTS);
    } catch (err) {
      console.error('Save error:', err);
      toast.error('Failed to save product');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 lg:p-8 max-w-4xl animate-pulse space-y-4">
        <div className="h-6 w-40 bg-primary-100 rounded" />
        <div className="h-[400px] bg-white rounded-xl border border-primary-100" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => navigate(ROUTES.ADMIN.PRODUCTS)}
          className="p-2 text-primary-400 hover:text-primary-900 hover:bg-primary-100 rounded-lg transition-all"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="font-serif text-2xl font-bold text-primary-900">
            {isEdit ? 'Edit Product' : 'Add New Product'}
          </h1>
          <p className="text-sm text-primary-500">
            {isEdit ? 'Update product details' : 'Fill in the product information'}
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {/* ═══ Basic Info ═══ */}
        <div className="bg-white rounded-xl border border-primary-100 p-6">
          <h2 className="font-semibold text-primary-900 mb-4">Basic Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-primary-700 mb-1.5">Product Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="Lavender Bliss Candle"
                className="w-full px-4 py-3 rounded-lg border border-primary-200 bg-warm-50 text-sm focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-primary-700 mb-1.5">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                rows={4}
                placeholder="Describe your product..."
                className="w-full px-4 py-3 rounded-lg border border-primary-200 bg-warm-50 text-sm focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all resize-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-primary-700 mb-1.5">Category *</label>
              <select
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-primary-200 bg-warm-50 text-sm focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
              >
                <option value="">Select category</option>
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-primary-700 mb-1.5">Tags</label>
              <input
                type="text"
                value={form.tags}
                onChange={(e) => updateField('tags', e.target.value)}
                placeholder="relaxing, lavender, gift"
                className="w-full px-4 py-3 rounded-lg border border-primary-200 bg-warm-50 text-sm focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
              />
              <p className="text-xs text-primary-400 mt-1">Comma separated</p>
            </div>
          </div>
        </div>

        {/* ═══ Pricing & Stock ═══ */}
        <div className="bg-white rounded-xl border border-primary-100 p-6">
          <h2 className="font-semibold text-primary-900 mb-4">Pricing & Inventory</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-primary-700 mb-1.5">Price (₹) *</label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => updateField('price', e.target.value)}
                placeholder="499"
                min="0"
                className="w-full px-4 py-3 rounded-lg border border-primary-200 bg-warm-50 text-sm focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-primary-700 mb-1.5">Sale Price (₹)</label>
              <input
                type="number"
                value={form.discountedPrice}
                onChange={(e) => updateField('discountedPrice', e.target.value)}
                placeholder="399"
                min="0"
                className="w-full px-4 py-3 rounded-lg border border-primary-200 bg-warm-50 text-sm focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
              />
              {form.discountedPrice && form.price && Number(form.discountedPrice) < Number(form.price) && (
                <p className="text-xs text-green-600 mt-1">
                  {Math.round((1 - Number(form.discountedPrice) / Number(form.price)) * 100)}% off — saves {formatCurrency(Number(form.price) - Number(form.discountedPrice))}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-primary-700 mb-1.5">Stock</label>
              <input
                type="number"
                value={form.stock}
                onChange={(e) => updateField('stock', e.target.value)}
                placeholder="50"
                min="0"
                className="w-full px-4 py-3 rounded-lg border border-primary-200 bg-warm-50 text-sm focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
              />
            </div>
          </div>
        </div>

        {/* ═══ Product Details ═══ */}
        <div className="bg-white rounded-xl border border-primary-100 p-6">
          <h2 className="font-semibold text-primary-900 mb-4">Product Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-primary-700 mb-1.5">Weight</label>
              <input
                type="text"
                value={form.weight}
                onChange={(e) => updateField('weight', e.target.value)}
                placeholder="200g"
                className="w-full px-4 py-3 rounded-lg border border-primary-200 bg-warm-50 text-sm focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-primary-700 mb-1.5">Burn Time</label>
              <input
                type="text"
                value={form.burn_time}
                onChange={(e) => updateField('burn_time', e.target.value)}
                placeholder="40-50 hours"
                className="w-full px-4 py-3 rounded-lg border border-primary-200 bg-warm-50 text-sm focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-primary-700 mb-1.5">Scent</label>
              <input
                type="text"
                value={form.scent}
                onChange={(e) => updateField('scent', e.target.value)}
                placeholder="Lavender & Vanilla"
                className="w-full px-4 py-3 rounded-lg border border-primary-200 bg-warm-50 text-sm focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-primary-700 mb-1.5">Ingredients</label>
              <input
                type="text"
                value={form.ingredients}
                onChange={(e) => updateField('ingredients', e.target.value)}
                placeholder="Soy wax, cotton wick, essential oils"
                className="w-full px-4 py-3 rounded-lg border border-primary-200 bg-warm-50 text-sm focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
              />
            </div>
          </div>
        </div>

        {/* ═══ Images ═══ */}
        <div className="bg-white rounded-xl border border-primary-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-primary-900">Images *</h2>
            <div className="flex items-center gap-2">
              <button
                onClick={openStorageBrowser}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-600 hover:text-accent-700 transition-colors"
              >
                <FolderOpen size={15} />
                Browse Storage
              </button>
            </div>
          </div>

          {/* Upload area */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-primary-200 rounded-xl p-8 text-center cursor-pointer hover:border-accent-400 hover:bg-accent-50/20 transition-all group"
          >
            {isUploading ? (
              <Loader2 size={28} className="mx-auto text-accent-500 animate-spin mb-2" />
            ) : (
              <Upload size={28} className="mx-auto text-primary-300 group-hover:text-accent-500 mb-2 transition-colors" />
            )}
            <p className="text-sm text-primary-500">
              {isUploading ? 'Uploading...' : 'Click to upload or drag & drop'}
            </p>
            <p className="text-xs text-primary-400 mt-1">PNG, JPG, WEBP up to 5MB each</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFileUpload(e.target.files)}
            />
          </div>

          {/* Image grid */}
          {images.length > 0 && (
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {images.map((url, idx) => (
                <div
                  key={idx}
                  className={`relative group rounded-lg overflow-hidden border-2 ${
                    thumbnail === url ? 'border-accent-500 ring-2 ring-accent-300' : 'border-primary-100'
                  }`}
                >
                  <img src={url} alt={`Product ${idx + 1}`} className="w-full h-28 object-cover" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                    <button
                      onClick={() => setThumbnail(url)}
                      className="p-1.5 bg-white rounded-full text-accent-600 hover:bg-accent-50 transition-colors"
                      title="Set as thumbnail"
                    >
                      <Star size={14} />
                    </button>
                    <button
                      onClick={() => removeImage(url)}
                      className="p-1.5 bg-white rounded-full text-red-500 hover:bg-red-50 transition-colors"
                      title="Remove"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  {thumbnail === url && (
                    <div className="absolute top-1 left-1 bg-accent-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                      THUMB
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ═══ Status ═══ */}
        <div className="bg-white rounded-xl border border-primary-100 p-6">
          <h2 className="font-semibold text-primary-900 mb-4">Status</h2>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => updateField('isActive', e.target.checked)}
              className="w-5 h-5 rounded border-primary-300 text-accent-600 focus:ring-accent-400"
            />
            <div>
              <span className="text-sm font-medium text-primary-900">Active</span>
              <p className="text-xs text-primary-400">Product will be visible in the shop</p>
            </div>
          </label>
        </div>

        {/* ═══ Save Bar ═══ */}
        <div className="flex items-center justify-between bg-white rounded-xl border border-primary-100 p-4 sticky bottom-4 shadow-lg">
          <button
            onClick={() => navigate(ROUTES.ADMIN.PRODUCTS)}
            className="px-4 py-2 text-sm text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary-900 hover:bg-primary-800 disabled:bg-primary-400 text-white rounded-lg text-sm font-semibold transition-all"
          >
            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {isEdit ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </div>

      {/* ═══ Firebase Storage Browser Modal ═══ */}
      {showStorageBrowser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-xl border border-primary-100 w-full max-w-2xl max-h-[80vh] flex flex-col shadow-xl">
            {/* Header */}
            <div className="px-5 py-4 border-b border-primary-100 flex items-center justify-between">
              <div>
                <h3 className="font-serif text-lg font-bold text-primary-900">Firebase Storage</h3>
                <p className="text-xs text-primary-400 font-mono mt-0.5">
                  /{storagePath || '(root)'}
                </p>
              </div>
              <button
                onClick={() => setShowStorageBrowser(false)}
                className="p-2 text-primary-400 hover:text-primary-900 hover:bg-primary-50 rounded-lg transition-all"
              >
                <X size={18} />
              </button>
            </div>

            {/* Breadcrumb nav */}
            <div className="px-5 py-2 border-b border-primary-50 flex items-center gap-1 text-sm overflow-x-auto">
              <button
                onClick={() => browseStorage('')}
                className="text-accent-600 hover:text-accent-700 font-medium flex-shrink-0"
              >
                Root
              </button>
              {storagePath.split('/').filter(Boolean).map((segment, idx, arr) => {
                const path = arr.slice(0, idx + 1).join('/');
                return (
                  <React.Fragment key={path}>
                    <span className="text-primary-300">/</span>
                    <button
                      onClick={() => browseStorage(path)}
                      className="text-accent-600 hover:text-accent-700 font-medium flex-shrink-0"
                    >
                      {segment}
                    </button>
                  </React.Fragment>
                );
              })}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-5">
              {storageLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 size={24} className="animate-spin text-accent-500" />
                </div>
              ) : storageItems.length === 0 ? (
                <div className="text-center py-12">
                  <ImageIcon size={32} className="mx-auto text-primary-200 mb-2" />
                  <p className="text-sm text-primary-400">This folder is empty</p>
                  <p className="text-xs text-primary-300 mt-1">Upload images to Firebase Storage to see them here</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {storageItems.map((item) =>
                    item.isFolder ? (
                      <button
                        key={item.fullPath}
                        onClick={() => browseStorage(item.fullPath)}
                        className="flex items-center gap-2 p-3 rounded-lg border border-primary-100 hover:bg-primary-50 hover:border-primary-200 transition-all text-left"
                      >
                        <FolderOpen size={20} className="text-amber-500 flex-shrink-0" />
                        <span className="text-sm font-medium text-primary-700 truncate">{item.name}</span>
                      </button>
                    ) : item.url ? (
                      <button
                        key={item.fullPath}
                        onClick={() => selectStorageImage(item.url!)}
                        className={`relative rounded-lg border-2 overflow-hidden hover:shadow-md transition-all ${
                          images.includes(item.url) ? 'border-accent-500 ring-2 ring-accent-300' : 'border-primary-100 hover:border-accent-300'
                        }`}
                      >
                        <img src={item.url} alt={item.name} className="w-full h-28 object-cover" />
                        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                          <p className="text-[10px] text-white truncate">{item.name}</p>
                        </div>
                        {images.includes(item.url) && (
                          <div className="absolute top-1 right-1 bg-accent-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                            ADDED
                          </div>
                        )}
                      </button>
                    ) : (
                      <div
                        key={item.fullPath}
                        className="flex items-center gap-2 p-3 rounded-lg border border-primary-100 text-left opacity-50"
                      >
                        <ImageIcon size={16} className="text-primary-300" />
                        <span className="text-xs text-primary-400 truncate">{item.name}</span>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-primary-100 flex items-center justify-between">
              <p className="text-xs text-primary-400">{images.length} image{images.length !== 1 ? 's' : ''} selected</p>
              <button
                onClick={() => setShowStorageBrowser(false)}
                className="px-4 py-2 bg-primary-900 hover:bg-primary-800 text-white text-sm font-semibold rounded-lg transition-all"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProductForm;

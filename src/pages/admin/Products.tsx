import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  Package,
  AlertTriangle,
} from 'lucide-react';
import { ROUTES } from '../../constants';
import { getProducts, softDeleteProduct } from '../../services/products/productService';
import { formatCurrency } from '../../utils/helpers';
import type { Product } from '../../types';
import toast from 'react-hot-toast';

const AdminProducts: React.FC = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [filtered, setFiltered] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      const res = await getProducts(1, 999);
      setProducts(res.items);
      setFiltered(res.items);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (!search.trim()) {
      setFiltered(products);
    } else {
      const q = search.toLowerCase();
      setFiltered(products.filter((p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)));
    }
  }, [search, products]);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await softDeleteProduct(deleteId);
      setProducts((prev) => prev.filter((p) => p.id !== deleteId));
      toast.success('Product deleted');
    } catch {
      toast.error('Failed to delete');
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="font-serif text-2xl font-bold text-primary-900 flex items-center gap-2">
            <Package size={22} className="text-accent-600" /> Products
          </h1>
          <p className="text-sm text-primary-500">{products.length} products</p>
        </div>
        <button
          onClick={() => navigate(ROUTES.ADMIN.PRODUCT_CREATE)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-900 hover:bg-primary-800 text-white rounded-lg text-sm font-semibold transition-all shadow-sm"
        >
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-300" />
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-80 pl-9 pr-4 py-2.5 rounded-lg border border-primary-200 bg-white text-sm text-primary-900 placeholder:text-primary-300 focus:outline-none focus:ring-2 focus:ring-accent-400/30 focus:border-accent-400 transition-all"
        />
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 bg-white rounded-lg border border-primary-100 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-primary-100">
          <Package size={40} className="mx-auto text-primary-200 mb-3" />
          <p className="text-primary-500 text-sm">{search ? 'No matching products' : 'No products yet'}</p>
          {!search && (
            <button
              onClick={() => navigate(ROUTES.ADMIN.PRODUCT_CREATE)}
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent-600 hover:text-accent-700"
            >
              <Plus size={14} /> Add your first product
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-primary-100 overflow-hidden">
          {/* Desktop table header */}
          <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-3 bg-primary-50/50 border-b border-primary-100 text-xs uppercase tracking-wider text-primary-400 font-semibold">
            <div className="col-span-5">Product</div>
            <div className="col-span-2">Category</div>
            <div className="col-span-1 text-right">Price</div>
            <div className="col-span-1 text-center">Stock</div>
            <div className="col-span-1 text-center">Status</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>

          <div className="divide-y divide-primary-50">
            {filtered.map((product) => (
              <div
                key={product.id}
                className="md:grid md:grid-cols-12 md:gap-4 md:items-center px-5 py-4 hover:bg-primary-50/30 transition-colors"
              >
                {/* Product */}
                <div className="col-span-5 flex items-center gap-3 mb-2 md:mb-0">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-primary-50 border border-primary-100 flex-shrink-0">
                    <img src={product.thumbnail || product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-primary-900 truncate">{product.name}</p>
                    <p className="text-xs text-primary-400 md:hidden">{product.category} &middot; {formatCurrency(product.discountedPrice || product.price)}</p>
                  </div>
                </div>

                {/* Category */}
                <div className="col-span-2 hidden md:block">
                  <span className="text-xs font-medium text-primary-600 bg-primary-50 px-2 py-1 rounded-full">{product.category}</span>
                </div>

                {/* Price */}
                <div className="col-span-1 hidden md:block text-right">
                  <p className="text-sm font-bold text-primary-900">{formatCurrency(product.discountedPrice || product.price)}</p>
                  {product.discountedPrice && (
                    <p className="text-xs text-primary-400 line-through">{formatCurrency(product.price)}</p>
                  )}
                </div>

                {/* Stock */}
                <div className="col-span-1 hidden md:flex justify-center">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${product.stock > 10 ? 'bg-green-50 text-green-600' : product.stock > 0 ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'}`}>
                    {product.stock}
                  </span>
                </div>

                {/* Status */}
                <div className="col-span-1 hidden md:flex justify-center">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${product.isActive ? 'bg-green-50 text-green-600' : 'bg-primary-100 text-primary-400'}`}>
                    {product.isActive ? 'Active' : 'Draft'}
                  </span>
                </div>

                {/* Actions */}
                <div className="col-span-2 flex items-center justify-end gap-1">
                  <Link
                    to={`/product/${product.id}`}
                    className="p-2 text-primary-400 hover:text-accent-600 hover:bg-accent-50 rounded-lg transition-all"
                    title="View"
                  >
                    <Eye size={16} />
                  </Link>
                  <button
                    onClick={() => navigate(`/admin/products/${product.id}/edit`)}
                    className="p-2 text-primary-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                    title="Edit"
                  >
                    <Edit3 size={16} />
                  </button>
                  <button
                    onClick={() => setDeleteId(product.id)}
                    className="p-2 text-primary-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-xl border border-primary-100 p-6 max-w-sm w-full shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
                <AlertTriangle size={20} className="text-red-500" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-primary-900">Delete Product</h3>
                <p className="text-xs text-primary-500">This action cannot be undone</p>
              </div>
            </div>
            <div className="flex items-center gap-2 justify-end">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 text-sm text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;

import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  doc,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, storage } from '../firebase/config';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import type { Product, PaginatedResponse } from '../../types';

/**
 * Get all active products with pagination
 */
export const getProducts = async (
  pageNumber: number = 1,
  pageSize: number = 12
): Promise<PaginatedResponse<Product>> => {
  try {
    // Simple query — filter client-side to avoid composite index requirements
    const snapshot = await getDocs(collection(db, 'products'));

    const items: Product[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.isActive !== false && data.isDeleted !== true) {
        items.push({
          ...data,
          id: docSnap.id,
          createdAt: data.createdAt?.toDate?.() || new Date(),
          updatedAt: data.updatedAt?.toDate?.() || new Date(),
        } as Product);
      }
    });

    // Sort by createdAt desc
    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const totalCount = items.length;
    const paginatedItems = items.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);

    return {
      items: paginatedItems,
      totalCount,
      currentPage: pageNumber,
      pageSize,
      totalPages: Math.ceil(totalCount / pageSize),
    };
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
};

/**
 * Get products by category
 */
export const getProductsByCategory = async (
  category: string,
  pageNumber: number = 1,
  pageSize: number = 12
): Promise<PaginatedResponse<Product>> => {
  try {
    // Simple query — filter client-side to avoid composite index requirements
    const snapshot = await getDocs(collection(db, 'products'));

    const items: Product[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.category === category && data.isActive !== false && data.isDeleted !== true) {
        items.push({
          ...data,
          id: docSnap.id,
          createdAt: data.createdAt?.toDate?.() || new Date(),
          updatedAt: data.updatedAt?.toDate?.() || new Date(),
        } as Product);
      }
    });

    // Sort by createdAt desc
    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const totalCount = items.length;
    const paginatedItems = items.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);

    return {
      items: paginatedItems,
      totalCount,
      currentPage: pageNumber,
      pageSize,
      totalPages: Math.ceil(totalCount / pageSize),
    };
  } catch (error) {
    console.error('Error fetching products by category:', error);
    throw error;
  }
};

/**
 * Get single product by ID
 */
export const getProductById = async (productId: string): Promise<Product> => {
  try {
    const docRef = doc(db, 'products', productId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      throw new Error('Product not found');
    }

    const data = docSnap.data();
    return {
      ...data,
      id: docSnap.id,
      createdAt: data.createdAt?.toDate?.() || (data.createdAt ? new Date(data.createdAt) : new Date()),
      updatedAt: data.updatedAt?.toDate?.() || (data.updatedAt ? new Date(data.updatedAt) : new Date()),
    } as Product;
  } catch (error) {
    console.error('Error fetching product:', error);
    throw error;
  }
};

/**
 * Search products by name or tags
 */
export const searchProducts = async (
  searchTerm: string,
  pageNumber: number = 1,
  pageSize: number = 12
): Promise<PaginatedResponse<Product>> => {
  try {
    // Simple search — filter client-side to avoid composite index requirements
    const snapshot = await getDocs(collection(db, 'products'));
    const searchTerm_lower = searchTerm.toLowerCase();

    const items: Product[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.isActive === false || data.isDeleted === true) return;
      if (
        data.name.toLowerCase().includes(searchTerm_lower) ||
        data.description.toLowerCase().includes(searchTerm_lower) ||
        (data.tags && data.tags.some((tag: string) => tag.toLowerCase().includes(searchTerm_lower)))
      ) {
        items.push({
          ...data,
          id: docSnap.id,
          createdAt: data.createdAt?.toDate?.() || new Date(),
          updatedAt: data.updatedAt?.toDate?.() || new Date(),
        } as Product);
      }
    });

    const totalCount = items.length;
    const paginatedItems = items.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);

    return {
      items: paginatedItems,
      totalCount,
      currentPage: pageNumber,
      pageSize,
      totalPages: Math.ceil(totalCount / pageSize),
    };
  } catch (error) {
    console.error('Error searching products:', error);
    throw error;
  }
};

/**
 * Create a new product (Admin only)
 */
export const createProduct = async (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  try {
    const docRef = doc(collection(db, 'products'));
    // Strip undefined values — Firestore rejects them
    const clean = JSON.parse(JSON.stringify({
      ...product,
      id: docRef.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));

    await setDoc(docRef, clean);
    return docRef.id;
  } catch (error) {
    console.error('Error creating product:', error);
    throw error;
  }
};

/**
 * Update product (Admin only)
 */
export const updateProduct = async (productId: string, updates: Partial<Product>): Promise<void> => {
  try {
    const docRef = doc(db, 'products', productId);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error('Error updating product:', error);
    throw error;
  }
};

/**
 * Soft delete product (Admin only)
 */
export const softDeleteProduct = async (productId: string): Promise<void> => {
  try {
    const docRef = doc(db, 'products', productId);
    await updateDoc(docRef, {
      isDeleted: true,
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    throw error;
  }
};

/**
 * Upload product image to Firebase Storage
 */
export const uploadProductImage = async (file: File, productId: string): Promise<string> => {
  try {
    const storageRef = ref(storage, `products/${productId}/${file.name}`);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    return url;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
};

/**
 * Delete product image from Firebase Storage
 */
export const deleteProductImage = async (imageUrl: string): Promise<void> => {
  try {
    const storageRef = ref(storage, imageUrl);
    await deleteObject(storageRef);
  } catch (error) {
    console.error('Error deleting image:', error);
    throw error;
  }
};

/**
 * Get all product categories
 */
export const getProductCategories = async (): Promise<string[]> => {
  try {
    const q = query(
      collection(db, 'products'),
      where('isActive', '==', true),
      where('isDeleted', '==', false)
    );

    const snapshot = await getDocs(q);
    const categories = new Set<string>();

    snapshot.forEach((doc) => {
      const category = doc.data().category;
      if (category) {
        categories.add(category);
      }
    });

    return Array.from(categories).sort();
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }
};

/**
 * Update product stock
 */
export const updateProductStock = async (productId: string, newStock: number): Promise<void> => {
  try {
    const docRef = doc(db, 'products', productId);
    await updateDoc(docRef, {
      stock: newStock,
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error('Error updating stock:', error);
    throw error;
  }
};

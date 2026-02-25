import {
  collection,
  getDocs,
  getDoc,
  doc,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import type { Order } from '../../types';

/** Parse a Firestore Timestamp, ISO string, or Date into a JS Date */
const toDate = (val: unknown): Date => {
  if (!val) return new Date();
  if (typeof val === 'string') return new Date(val);
  if (val instanceof Date) return val;
  if (typeof (val as { toDate?: () => Date }).toDate === 'function') return (val as { toDate: () => Date }).toDate();
  return new Date();
};

/**
 * Create a new order
 */
export const createOrder = async (order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  try {
    const docRef = doc(collection(db, 'orders'));

    // Strip undefined values — Firestore rejects them
    const clean = JSON.parse(JSON.stringify({
      ...order,
      id: docRef.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));

    await setDoc(docRef, clean);
    return docRef.id;
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
};

/**
 * Get order by ID
 */
export const getOrderById = async (orderId: string): Promise<Order> => {
  try {
    const docRef = doc(db, 'orders', orderId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      throw new Error('Order not found');
    }

    const data = docSnap.data();
    return {
      ...data,
      id: docSnap.id,
      createdAt: toDate(data.createdAt),
      updatedAt: toDate(data.updatedAt),
    } as Order;
  } catch (error) {
    console.error('Error fetching order:', error);
    throw error;
  }
};

/**
 * Get orders by user ID (client-side filter to avoid composite index requirement)
 */
export const getOrdersByUserId = async (userId: string): Promise<Order[]> => {
  try {
    const snapshot = await getDocs(collection(db, 'orders'));
    const orders: Order[] = [];

    snapshot.forEach((d) => {
      const data = d.data();
      if (data.userId === userId) {
        orders.push({
          ...data,
          id: d.id,
          createdAt: toDate(data.createdAt),
          updatedAt: toDate(data.updatedAt),
        } as Order);
      }
    });

    // Sort newest first
    orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return orders;
  } catch (error) {
    console.error('Error fetching user orders:', error);
    throw error;
  }
};

/**
 * Get orders by email (for guest checkout — client-side filter)
 */
export const getOrdersByEmail = async (email: string): Promise<Order[]> => {
  try {
    const snapshot = await getDocs(collection(db, 'orders'));
    const orders: Order[] = [];

    snapshot.forEach((d) => {
      const data = d.data();
      if (data.email === email) {
        orders.push({
          ...data,
          id: d.id,
          createdAt: toDate(data.createdAt),
          updatedAt: toDate(data.updatedAt),
        } as Order);
      }
    });

    orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return orders;
  } catch (error) {
    console.error('Error fetching orders by email:', error);
    throw error;
  }
};

/**
 * Get all orders (Admin only — client-side sort)
 */
export const getAllOrders = async (): Promise<Order[]> => {
  try {
    const snapshot = await getDocs(collection(db, 'orders'));
    const orders: Order[] = [];

    snapshot.forEach((d) => {
      const data = d.data();
      orders.push({
        ...data,
        id: d.id,
        createdAt: toDate(data.createdAt),
        updatedAt: toDate(data.updatedAt),
      } as Order);
    });

    orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return orders;
  } catch (error) {
    console.error('Error fetching all orders:', error);
    throw error;
  }
};

/**
 * Update order status (Admin only)
 */
export const updateOrderStatus = async (
  orderId: string,
  orderStatus: Order['orderStatus']
): Promise<void> => {
  try {
    const docRef = doc(db, 'orders', orderId);
    await updateDoc(docRef, {
      orderStatus,
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error('Error updating order status:', error);
    throw error;
  }
};

/**
 * Update payment status
 */
export const updatePaymentStatus = async (
  orderId: string,
  paymentStatus: Order['paymentStatus'],
  paymentId?: string,
  paymentSignature?: string
): Promise<void> => {
  try {
    const docRef = doc(db, 'orders', orderId);
    const updates: Record<string, unknown> = {
      paymentStatus,
      updatedAt: new Date(),
    };

    if (paymentId) updates.paymentId = paymentId;
    if (paymentSignature) updates.paymentSignature = paymentSignature;

    await updateDoc(docRef, updates);
  } catch (error) {
    console.error('Error updating payment status:', error);
    throw error;
  }
};

/**
 * Cancel order
 */
export const cancelOrder = async (orderId: string): Promise<void> => {
  try {
    const docRef = doc(db, 'orders', orderId);
    await updateDoc(docRef, {
      orderStatus: 'cancelled',
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error('Error cancelling order:', error);
    throw error;
  }
};

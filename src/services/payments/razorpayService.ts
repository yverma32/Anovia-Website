import type { RazorpayResponse, RazorpayOptions } from '../../types';

/**
 * Initialize Razorpay checkout
 */
export const initializeRazorpayCheckout = async (options: RazorpayOptions): Promise<void> => {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;

    script.onload = () => {
      const rzp = new (window as any).Razorpay(options);
      rzp.open();
      resolve();
    };

    script.onerror = () => {
      reject(new Error('Failed to load Razorpay script'));
    };

    document.body.appendChild(script);
  });
};

/**
 * Verify payment signature
 * This should typically be done on the backend for security
 */
export const verifyPaymentSignature = async (
  orderId: string,
  paymentId: string,
  signature: string
): Promise<boolean> => {
  try {
    // Since crypto module is not available in browser, we need to call backend
    // This verification should happen on your backend
    const response = await fetch('/api/orders/verify-payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        orderId,
        paymentId,
        signature,
      }),
    });

    if (!response.ok) {
      return false;
    }

    const data = await response.json();
    return data.verified;
  } catch (error) {
    console.error('Error verifying payment signature:', error);
    return false;
  }
};

/**
 * Create Razorpay order from backend
 * This should be called from your backend API
 */
export const createRazorpayOrder = async (
  amount: number,
  currency: string = 'INR',
  orderId: string
): Promise<string> => {
  try {
    // This should be called as an API endpoint on your backend
    const response = await fetch('/api/orders/create-razorpay-order', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(amount * 100), // Razorpay expects amount in paise
        currency,
        receipt: orderId,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to create Razorpay order');
    }

    const data = await response.json();
    return data.id;
  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    throw error;
  }
};

/**
 * Verify payment on backend
 */
export const verifyPaymentOnBackend = async (
  orderId: string,
  paymentId: string,
  signature: string
): Promise<boolean> => {
  try {
    const response = await fetch('/api/orders/verify-payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        orderId,
        paymentId,
        signature,
      }),
    });

    if (!response.ok) {
      throw new Error('Payment verification failed');
    }

    const data = await response.json();
    return data.verified;
  } catch (error) {
    console.error('Error verifying payment:', error);
    return false;
  }
};;

/**
 * Format amount for Razorpay (paise)
 */
export const formatAmountForRazorpay = (amount: number): number => {
  return Math.round(amount * 100);
};

/**
 * Format Razorpay response for storage
 */
export const formatRazorpayResponse = (response: RazorpayResponse) => {
  return {
    paymentId: response.razorpay_payment_id,
    orderId: response.razorpay_order_id,
    signature: response.razorpay_signature,
  };
};

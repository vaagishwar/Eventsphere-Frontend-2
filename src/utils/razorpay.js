let checkoutScriptPromise;

export const loadRazorpayCheckout = () => {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  if (checkoutScriptPromise) return checkoutScriptPromise;

  checkoutScriptPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    const script = existingScript || document.createElement('script');
    const onLoad = () => {
      if (window.Razorpay) resolve(window.Razorpay);
      else reject(new Error('Razorpay Checkout did not initialize.'));
    };
    const onError = () => reject(new Error('Razorpay Checkout could not be loaded.'));

    script.addEventListener('load', onLoad, { once: true });
    script.addEventListener('error', onError, { once: true });
    if (!existingScript) {
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);
    }
  }).catch((error) => {
    checkoutScriptPromise = undefined;
    throw error;
  });

  return checkoutScriptPromise;
};

export const isValidRazorpayOrder = (order, keyId) =>
  typeof keyId === 'string' && keyId.trim().length > 0 &&
  typeof order?.id === 'string' && order.id.length > 0 &&
  Number.isSafeInteger(order.amount) && order.amount > 0 &&
  order.currency === 'INR';

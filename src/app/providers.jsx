'use client';

import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { Toaster } from 'sonner';
import store, { persistor } from '@/redux/store';
import Cart from '@/components/Cart';
import Wishlist from '@/components/Wishlist';
import { ThemeProvider } from '@/contexts/ThemeContext';
import SmoothScrollProvider from '@/components/motion/SmoothScrollProvider';
import { SpeedInsights } from '@vercel/speed-insights/next';

export function Providers({ children }) {
  return (
    <Provider store={store}>
      <PersistGate persistor={persistor}>
        {() => (
          <ThemeProvider>
            <SmoothScrollProvider>
              {children}
              <Cart />
              <Wishlist />
              <SpeedInsights />
              <Toaster position="top-right" richColors={false} />
            </SmoothScrollProvider>
          </ThemeProvider>
        )}
      </PersistGate>
    </Provider>
  );
}

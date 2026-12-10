'use client';

import dynamic from 'next/dynamic';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { Toaster } from 'sonner';
import store, { persistor } from '@/redux/store';
import Cart from '@/components/Cart';
import Wishlist from '@/components/Wishlist';
import { ThemeProvider } from '@/contexts/ThemeContext';
import SmoothScrollProvider from '@/components/motion/SmoothScrollProvider';
import { SpeedInsights } from '@vercel/speed-insights/next';

const NextTopLoader = dynamic(() => import('nextjs-toploader'), { ssr: false });

export function Providers({ children }) {
  return (
    <Provider store={store}>
      <PersistGate persistor={persistor}>
        {() => (
          <ThemeProvider>
            <SmoothScrollProvider>
              <NextTopLoader
                color="#D48332"
                initialPosition={0.08}
                crawlSpeed={200}
                height={4}
                crawl
                showSpinner={false}
                easing="ease"
                speed={200}
                shadow="0 0 12px rgba(212, 131, 50, 0.75), 0 0 6px rgba(232, 210, 181, 0.8)"
                zIndex={99999}
              />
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

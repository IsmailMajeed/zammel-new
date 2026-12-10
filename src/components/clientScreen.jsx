'use client';

import React from 'react';
import { motion } from 'framer-motion';

export default function ClientScreen({ children }) {
  return (
    <main className="min-h-screen bg-bodyBackground text-bodyForeground">
      <motion.div
        id="main-page"
        className="md:ml-[276px] px-4 md:px-6 pt-20 pb-8"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="max-w-[1440px]">
          {children}
        </div>
      </motion.div>
    </main>
  );
}

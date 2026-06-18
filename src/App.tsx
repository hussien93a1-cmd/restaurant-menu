/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AppProvider } from './context/AppDataContext';
import { CartProvider } from './context/CartContext';
import LandingPage from './pages/LandingPage';

export default function App() {
  return (
    <AppProvider>
      <CartProvider>
        <Router>
          <Toaster position="top-center" />
          <Routes>
            <Route path="/" element={<LandingPage />} />
          </Routes>
        </Router>
      </CartProvider>
    </AppProvider>
  );
}


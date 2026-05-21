import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ChatPage from './pages/ChatPage';
import SkripsiView from './pages/myfiles/SkripsiView';
import { MarketingBanner } from './components/MarketingBanner';

import { AuthTooltip } from './components/AuthTooltip';

export default function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ChatPage />} />
          <Route path="/skripsi" element={<SkripsiView />} />
        </Routes>
      </BrowserRouter>
      <MarketingBanner />
      <AuthTooltip />
    </>
  );
}

import React, { useEffect, useState } from 'react';
import GiftTypeSelection from './components/GiftTypeSelection';
import CreateGift from './components/CreateGift';
import ReceiverGift from './components/ReceiverGift';
import { GiftData, AppMode } from './types';
import LZString from 'lz-string';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.SELECT_TYPE);
  const [giftData, setGiftData] = useState<GiftData | null>(null);

  useEffect(() => {
    // Try compressed hash format first (new short links)
    const hash = window.location.hash.slice(1);
    if (hash) {
      try {
        const json = LZString.decompressFromEncodedURIComponent(hash);
        if (json) {
          const p = JSON.parse(json);
          setGiftData({
            recipient: p.t || '',
            sender: p.f || '',
            message: p.m || '',
            imageId: p.i ? parseInt(p.i) : 0,
            customImageUrl: p.c || undefined,
            openDate: p.d || undefined,
          });
          setMode(AppMode.VIEW);
          return;
        }
      } catch { /* fall through to legacy format */ }
    }

    // Legacy query-param format (backward compat)
    const params = new URLSearchParams(window.location.search);
    const to = params.get('to');
    const from = params.get('from');
    const msg = params.get('msg');
    const img = params.get('img');
    
    if (to && from && msg) {
      setGiftData({
        recipient: to,
        sender: from,
        message: msg,
        imageId: img ? parseInt(img) : 0,
        openDate: params.get('date') || undefined
      });
      setMode(AppMode.VIEW);
    }
  }, []);

  const handlePreview = (data: GiftData) => {
    setGiftData(data);
    setMode(AppMode.VIEW);
  };

  return (
    <div className="antialiased font-display">
      {mode === AppMode.SELECT_TYPE ? (
        <GiftTypeSelection onSelectBirthday={() => setMode(AppMode.CREATE)} />
      ) : mode === AppMode.CREATE ? (
        <CreateGift onPreview={handlePreview} />
      ) : (
        giftData && <ReceiverGift data={giftData} />
      )}
    </div>
  );
};

export default App;
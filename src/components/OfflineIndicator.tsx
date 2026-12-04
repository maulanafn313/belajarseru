import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none max-w-[calc(100vw-2rem)] storybook-card-sm flex items-center gap-2 rounded-2xl bg-[#FEF3C7] px-3.5 py-1.5 text-xs sm:text-sm font-bold text-[#4A2C1D]"
    >
      <WifiOff className="w-4 h-4 text-[#D97706] shrink-0" />
      <span className="truncate">Internet putus — Data tersimpan aman di perangkat</span>
    </div>
  );
};

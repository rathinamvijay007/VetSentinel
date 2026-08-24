import React, { createContext, useContext, useState, useEffect } from 'react';
import { useToast } from './ToastContext';

const OfflineContext = createContext(null);

export const OfflineProvider = ({ children }) => {
  const [networkMode, setNetworkMode] = useState('ONLINE'); // ONLINE, POOR, OFFLINE
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const { addToast } = useToast();

  const toggleNetworkMode = (mode) => {
    setNetworkMode(mode);
    if (mode === 'OFFLINE') {
      addToast('Offline Mode Active — local state enabled.', 'warning');
    } else if (mode === 'ONLINE' && pendingSyncCount > 0) {
      addToast(`${pendingSyncCount} pending records synchronized with government database.`, 'success');
      setPendingSyncCount(0);
    } else if (mode === 'ONLINE') {
      addToast('Network connection restored. System synchronized.', 'success');
    }
  };

  const addPendingSync = () => {
    setPendingSyncCount((prev) => prev + 1);
  };

  return (
    <OfflineContext.Provider
      value={{
        networkMode,
        isOffline: networkMode === 'OFFLINE',
        isPoor: networkMode === 'POOR',
        pendingSyncCount,
        toggleNetworkMode,
        addPendingSync,
      }}
    >
      {children}
    </OfflineContext.Provider>
  );
};

export const useOffline = () => useContext(OfflineContext);

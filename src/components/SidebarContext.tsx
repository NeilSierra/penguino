'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

const LEFT_KEY = 'penguino_left_sidebar_collapsed_v1';
const RIGHT_KEY = 'penguino_right_sidebar_collapsed_v1';

interface SidebarContextValue {
  leftCollapsed: boolean;
  rightCollapsed: boolean;
  toggleLeft: () => void;
  toggleRight: () => void;
}

const SidebarContext = createContext<SidebarContextValue>({
  leftCollapsed: false,
  rightCollapsed: false,
  toggleLeft: () => {},
  toggleRight: () => {},
});

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);

  useEffect(() => {
    setLeftCollapsed(window.localStorage.getItem(LEFT_KEY) === 'true');
    setRightCollapsed(window.localStorage.getItem(RIGHT_KEY) === 'true');
  }, []);

  const toggleLeft = () => {
    setLeftCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem(LEFT_KEY, String(next));
      return next;
    });
  };

  const toggleRight = () => {
    setRightCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem(RIGHT_KEY, String(next));
      return next;
    });
  };

  return (
    <SidebarContext.Provider
      value={{ leftCollapsed, rightCollapsed, toggleLeft, toggleRight }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  return useContext(SidebarContext);
}

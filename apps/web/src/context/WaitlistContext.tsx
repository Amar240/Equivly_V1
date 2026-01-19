"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

interface WaitlistContextType {
  isOpen: boolean;
  prefilledEmail: string;
  openWaitlist: (email?: string) => void;
  closeWaitlist: () => void;
  isPartnerOpen: boolean;
  openPartnerModal: () => void;
  closePartnerModal: () => void;
}

const WaitlistContext = createContext<WaitlistContextType>({
  isOpen: false,
  prefilledEmail: "",
  openWaitlist: () => {},
  closeWaitlist: () => {},
  isPartnerOpen: false,
  openPartnerModal: () => {},
  closePartnerModal: () => {},
});

export function WaitlistProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [prefilledEmail, setPrefilledEmail] = useState("");
  const [isPartnerOpen, setIsPartnerOpen] = useState(false);

  const openWaitlist = (email?: string) => {
    if (email) setPrefilledEmail(email);
    setIsOpen(true);
  };

  const closeWaitlist = () => {
    setIsOpen(false);
    // Optional: clear email on close or keep it? Keeping it feels better for UX if they accidentally close.
  };

  const openPartnerModal = () => setIsPartnerOpen(true);
  const closePartnerModal = () => setIsPartnerOpen(false);

  const value = React.useMemo(() => ({
      isOpen, 
      prefilledEmail, 
      openWaitlist, 
      closeWaitlist,
      isPartnerOpen,
      openPartnerModal,
      closePartnerModal
  }), [isOpen, prefilledEmail, isPartnerOpen]);

  return (
    <WaitlistContext.Provider value={value}>
      {children}
    </WaitlistContext.Provider>
  );
}

export function useWaitlist() {
  return useContext(WaitlistContext);
}

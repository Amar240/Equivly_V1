"use client";

import { createContext, useContext, useState, ReactNode, Suspense } from "react";
import { useSearchParams } from "next/navigation";

interface ModalContextType {
  isPartnerOpen: boolean;
  openPartnerModal: () => void;
  closePartnerModal: () => void;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export function ModalProvider({ children }: { children: ReactNode }) {
  const [isPartnerOpen, setIsPartnerOpen] = useState(false);

  const openPartnerModal = () => setIsPartnerOpen(true);
  const closePartnerModal = () => setIsPartnerOpen(false);

  // Check URL params for dedicated partner landing
  // Wrapped in Suspense boundary in the component usage typically, 
  // but for a Context provider simply checking params, we might need to be careful with SSR.
  // For now, simple state is enough.

  return (
    <ModalContext.Provider
      value={{
        isPartnerOpen,
        openPartnerModal,
        closePartnerModal,
      }}
    >
      {children}
    </ModalContext.Provider>
  );
}

export function useModal() {
  const context = useContext(ModalContext);
  if (context === undefined) {
    throw new Error("useModal must be used within a ModalProvider");
  }
  return context;
}

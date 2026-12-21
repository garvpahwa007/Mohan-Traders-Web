import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useState,
} from 'react';
import type { EnquiryType } from '@/config/siteContent';

interface OpenModalOptions {
  defaultEnquiryType?: EnquiryType;
  triggerElement?: HTMLElement | null;
}

interface EnquiryModalContextValue {
  isOpen: boolean;
  defaultEnquiryType: EnquiryType;
  openModal: (options?: OpenModalOptions) => void;
  closeModal: () => void;
}

const EnquiryModalContext = createContext<EnquiryModalContextValue | null>(
  null
);

export function EnquiryModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [defaultEnquiryType, setDefaultEnquiryType] = useState<EnquiryType>(
    'Bulk Sugar Requirement'
  );
  const [restoreTarget, setRestoreTarget] = useState<HTMLElement | null>(null);

  const openModal = useCallback((options?: OpenModalOptions) => {
    setRestoreTarget(
      options?.triggerElement ?? (document.activeElement as HTMLElement | null)
    );
    setDefaultEnquiryType(
      options?.defaultEnquiryType ?? 'Bulk Sugar Requirement'
    );
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    window.setTimeout(() => {
      restoreTarget?.focus();
    }, 50);
  }, [restoreTarget]);

  return (
    <EnquiryModalContext.Provider
      value={{ isOpen, defaultEnquiryType, openModal, closeModal }}
    >
      {children}
    </EnquiryModalContext.Provider>
  );
}

export function useEnquiryModal() {
  const ctx = useContext(EnquiryModalContext);
  if (!ctx) {
    throw new Error(
      'useEnquiryModal must be used inside EnquiryModalProvider'
    );
  }
  return ctx;
}

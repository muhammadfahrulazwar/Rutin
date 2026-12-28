import React, { useEffect, useId } from 'react';
import { X } from 'lucide-react';

export interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  open,
  onClose,
  title,
  subtitle,
  footer,
  children,
}) => {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
    >
      <button
        type="button"
        aria-label="Tutup panel"
        onClick={onClose}
        className="fixed inset-0 bg-[rgba(17,17,17,0.35)]"
      />
      <div className="animate-sheet-up relative z-10 flex max-h-[88dvh] w-full max-w-[430px] flex-col overflow-hidden rounded-t-[24px] bg-rutin-surface shadow-sheet">
        <div className="flex shrink-0 justify-center pt-3 pb-1">
          <span className="block h-[4px] w-[36px] rounded-full bg-rutin-hairline" aria-hidden="true" />
        </div>
        {(title || subtitle) && (
          <div className="flex shrink-0 items-start justify-between gap-3 px-5 pt-1 pb-3">
            <div>
              {title && (
                <h2
                  id={titleId}
                  className="font-display text-[20px] font-bold tracking-[-0.02em] text-rutin-ink"
                >
                  {title}
                </h2>
              )}
              {subtitle && <p className="mt-1 text-[13px] text-rutin-muted">{subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full text-rutin-muted hover:bg-rutin-surface-subtle hover:text-rutin-ink"
            >
              <X size={20} strokeWidth={2} />
            </button>
          </div>
        )}
        <div
          className={`min-h-0 flex-1 overflow-y-auto px-5 no-scrollbar ${
            footer ? 'pb-4' : 'pb-[calc(1rem+env(safe-area-inset-bottom))]'
          }`}
        >
          {children}
        </div>
        {footer && (
          <div className="sticky bottom-0 shrink-0 border-t border-rutin-hairline bg-rutin-surface px-5 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

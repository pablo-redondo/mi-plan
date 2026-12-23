import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from './Icon';

/** Modal space for what doesn't fit on the screen. Mounted = open; it asks to be unmounted on close. */
export function Sheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  /** Closes the dialog and unmounts it once its exit transition is over. */
  function close() {
    const dialog = ref.current;
    if (!dialog) return onClose();
    dialog.close();
    Promise.allSettled(dialog.getAnimations().map((a) => a.finished)).then(onClose);
  }

  return (
    <dialog
      ref={ref}
      aria-label={title}
      className="sheet"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      // The dialog itself is only hit when the tap lands on the backdrop.
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="flex max-h-[90dvh] flex-col">
        <div className="flex shrink-0 items-center justify-between gap-4 pt-3 pr-3 pb-2 pl-5">
          <h2 className="display text-[20px]">{title}</h2>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={close}
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface2 text-text hover:bg-surface3"
          >
            <Icon name="cross" className="size-5" />
          </button>
        </div>
        <div className="scroller min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-1 pb-[max(20px,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </dialog>
  );
}

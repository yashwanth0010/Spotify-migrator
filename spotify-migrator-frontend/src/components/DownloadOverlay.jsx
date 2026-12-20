import { useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import LoadingSpinner from './LoadingSpinner.jsx';

const DOWNLOAD_MESSAGE = 'Pls wait(30sec to 2min) your song is downloading';

// Keep the overlay outside the app root so downloads can still save their blobs.
export default function DownloadOverlay({ progress }) {
  const overlayRef = useRef(null);

  useLayoutEffect(() => {
    const appRoot = document.getElementById('root');
    const previousFocus = document.activeElement;
    const previousInert = appRoot.inert;
    const previousOverflow = document.body.style.overflow;

    appRoot.inert = true;
    document.body.style.overflow = 'hidden';
    overlayRef.current.focus({ preventScroll: true });

    return () => {
      appRoot.inert = previousInert;
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, []);

  return createPortal(
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="Song download in progress"
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === 'Tab') event.preventDefault();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-6 text-center focus:outline-none"
    >
      <div role="status" aria-live="polite" className="flex flex-col items-center gap-2">
        <LoadingSpinner message={DOWNLOAD_MESSAGE} />
        {progress && (
          <p className="text-spotify-lightgray text-sm">
            Processed {progress.processed} of {progress.total} songs…
          </p>
        )}
      </div>
    </div>,
    document.body,
  );
}

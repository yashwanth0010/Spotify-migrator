// Animated Spotify-green spinner; pass fullscreen to center it on the entire viewport
export default function LoadingSpinner({ fullscreen = false, message = 'Loading…' }) {
  const spinner = (
    <div className="flex flex-col items-center gap-3">
      <svg
        className="animate-spin w-10 h-10 text-spotify-green"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8v8H4z"
        />
      </svg>
      <span className="text-spotify-lightgray text-sm">{message}</span>
    </div>
  );

  if (fullscreen) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-spotify-dark">
        {spinner}
      </div>
    );
  }

  return spinner;
}

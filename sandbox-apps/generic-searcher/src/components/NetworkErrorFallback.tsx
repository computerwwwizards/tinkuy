interface NetworkErrorFallbackProps {
  onRetry: () => void;
}

export function NetworkErrorFallback({ onRetry }: NetworkErrorFallbackProps) {
  return (
    <div role="alert" className="rounded-lg bg-red-950/60 p-6 text-center">
      <h2 className="font-semibold">Unable to load content</h2>
      <p className="mt-2 text-sm text-gray-200">
        Check your connection and try again.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded-md bg-white px-4 py-2 font-semibold text-red-700 hover:bg-gray-100"
      >
        Try again
      </button>
    </div>
  );
}

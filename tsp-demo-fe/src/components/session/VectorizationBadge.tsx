interface VectorizationBadgeProps {
  isVectorized: boolean;
}

export function VectorizationBadge({ isVectorized }: VectorizationBadgeProps) {
  if (isVectorized) {
    return (
      <div className="flex items-center gap-2">
        <svg
          className="h-5 w-5 text-green-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <div>
          <span className="text-green-700 font-medium">Embeddings Generated</span>
          <p className="text-sm text-gray-500">Session is searchable</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <svg
        className="h-5 w-5 text-gray-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
      <span className="text-gray-500">Vectorization pending</span>
    </div>
  );
}

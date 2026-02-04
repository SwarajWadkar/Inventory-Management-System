export const LoadingSkeleton = ({ count = 5 }) => {
  return (
    <div className="space-y-4">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="bg-gray-200 h-12 rounded-lg animate-pulse" />
      ))}
    </div>
  );
};

export const CardSkeleton = () => {
  return (
    <div className="card space-y-4">
      <div className="h-6 bg-gray-200 rounded animate-pulse w-3/4" />
      <div className="h-4 bg-gray-200 rounded animate-pulse" />
      <div className="h-4 bg-gray-200 rounded animate-pulse w-5/6" />
    </div>
  );
};

export default LoadingSkeleton;

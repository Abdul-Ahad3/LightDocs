export default function Loading() {
  return (
    <div className="mx-auto max-w-3xl py-8">
      <div className="mb-8 h-8 w-40 animate-pulse rounded bg-gray-100" />
      <div className="space-y-2">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-12 animate-pulse rounded-lg bg-gray-50" />
        ))}
      </div>
    </div>
  );
}
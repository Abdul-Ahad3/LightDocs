"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <p className="mb-4 text-sm text-gray-600">Something went wrong loading your documents.</p>
      <button onClick={() => reset()} className="text-sm text-gray-900 underline">
        Try again
      </button>
    </div>
  );
}
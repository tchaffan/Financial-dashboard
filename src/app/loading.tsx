import { Skeleton, SkeletonText, SkeletonTable } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header Skeleton */}
      <div className="sticky top-0 z-40 border-b border-gray-800 bg-gray-900/95 backdrop-blur">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Skeleton variant="circular" width={32} height={32} />
            <Skeleton variant="text" width={150} />
          </div>
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <Skeleton variant="rectangular" height={40} className="w-full rounded-lg" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton variant="circular" width={32} height={32} />
            <Skeleton variant="circular" width={32} height={32} />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex">
        {/* Sidebar Skeleton */}
        <aside className="hidden lg:flex w-64 flex-shrink-0 border-r border-gray-800 bg-gray-900">
          <div className="flex flex-col h-full p-2 space-y-1">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} variant="rectangular" height={40} className="w-full rounded-lg" />
            ))}
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 p-6">
          {/* Page Title */}
          <div className="mb-6">
            <Skeleton variant="text" width={200} height={32} />
            <Skeleton variant="text" width={300} className="mt-2" />
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-gray-900 border border-gray-800 rounded-lg p-4">
                <Skeleton variant="text" width={100} />
                <Skeleton variant="text" width={150} className="mt-2" />
                <Skeleton variant="text" width={80} className="mt-2" />
              </div>
            ))}
          </div>

          {/* Chart Section */}
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between mb-4">
              <Skeleton variant="text" width={150} />
              <div className="flex gap-2">
                <Skeleton variant="rectangular" width={80} height={32} />
                <Skeleton variant="rectangular" width={80} height={32} />
              </div>
            </div>
            <Skeleton variant="rectangular" height={400} className="w-full rounded-lg" />
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-6">
              <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
                <Skeleton variant="text" width={150} className="mb-4" />
                <SkeletonText lines={5} />
              </div>
              <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
                <Skeleton variant="text" width={150} className="mb-4" />
                <SkeletonTable rows={4} columns={3} />
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
                <Skeleton variant="text" width={150} className="mb-4" />
                <Skeleton variant="rectangular" height={200} className="w-full rounded-lg" />
              </div>
              <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
                <Skeleton variant="text" width={150} className="mb-4" />
                <SkeletonText lines={4} />
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Footer Skeleton */}
      <footer className="border-t border-gray-800 bg-gray-900">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-4">
            <Skeleton variant="circular" width={8} height={8} />
            <Skeleton variant="text" width={60} />
          </div>
          <Skeleton variant="text" width={80} />
        </div>
      </footer>
    </div>
  );
}

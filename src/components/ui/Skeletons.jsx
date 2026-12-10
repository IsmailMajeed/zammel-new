export function SkeletonBlock({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-md bg-surface-muted/90 animate-pulse ${className}`.trim()}
    />
  );
}

export function AdminSkeletonBlock({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-md bg-surface-muted/90 animate-pulse ${className}`.trim()}
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col rounded-xl border border-hairline bg-surface overflow-hidden">
      <SkeletonBlock className="aspect-[4/3] w-full rounded-none" />
      <div className="p-4 space-y-3">
        <div className="space-y-2">
          <SkeletonBlock className="h-4 w-3/4" />
          <SkeletonBlock className="h-4 w-1/3" />
        </div>
        <div className="flex gap-1.5">
          <SkeletonBlock className="h-6 w-14" />
          <SkeletonBlock className="h-6 w-14" />
        </div>
        <div className="flex gap-1.5">
          <SkeletonBlock className="h-6 w-8" />
          <SkeletonBlock className="h-6 w-8" />
          <SkeletonBlock className="h-6 w-8" />
        </div>
        <SkeletonBlock className="h-9 w-full rounded-lg" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <main className="min-h-screen bg-canvas py-8 md:py-12">
      <div className="container space-y-8">
        <SkeletonBlock className="h-4 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-7 space-y-3">
            <SkeletonBlock className="aspect-[4/5] w-full rounded-xl" />
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <SkeletonBlock key={i} className="aspect-square w-full rounded-lg" />
              ))}
            </div>
          </div>
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3 border-b border-hairline pb-5">
              <SkeletonBlock className="h-3.5 w-36" />
              <SkeletonBlock className="h-8 w-4/5" />
              <SkeletonBlock className="h-7 w-1/3" />
            </div>
            <div className="space-y-2">
              <SkeletonBlock className="h-4 w-full" />
              <SkeletonBlock className="h-4 w-5/6" />
              <SkeletonBlock className="h-4 w-2/3" />
            </div>
            <div className="flex gap-2">
              <SkeletonBlock className="h-9 w-20 rounded-lg" />
              <SkeletonBlock className="h-9 w-20 rounded-lg" />
            </div>
            <div className="flex gap-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <SkeletonBlock key={i} className="h-10 w-12 rounded-lg" />
              ))}
            </div>
            <SkeletonBlock className="h-12 w-full rounded-lg" />
            <div className="grid grid-cols-2 gap-3">
              <SkeletonBlock className="h-11 w-full rounded-lg" />
              <SkeletonBlock className="h-11 w-full rounded-lg" />
            </div>
            <SkeletonBlock className="h-44 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </main>
  );
}

export function CheckoutSkeleton() {
  return (
    <main className="min-h-screen bg-canvas py-8 md:py-12">
      <div className="container max-w-6xl space-y-8">
        <div className="space-y-3">
          <SkeletonBlock className="h-4 w-28" />
          <SkeletonBlock className="h-9 w-40" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-xl border border-hairline bg-surface p-6 space-y-4">
              <SkeletonBlock className="h-6 w-44" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <SkeletonBlock className="h-11 w-full rounded-lg" />
                <SkeletonBlock className="h-11 w-full rounded-lg" />
                <SkeletonBlock className="h-11 w-full rounded-lg" />
                <SkeletonBlock className="h-11 w-full rounded-lg" />
              </div>
              <SkeletonBlock className="h-11 w-full rounded-lg" />
            </div>
            <SkeletonBlock className="h-44 w-full rounded-xl" />
            <SkeletonBlock className="h-14 w-full rounded-lg" />
          </div>
          <div className="lg:col-span-1">
            <div className="rounded-xl border border-hairline bg-surface p-6 space-y-4">
              <SkeletonBlock className="h-6 w-36" />
              <SkeletonBlock className="h-16 w-full rounded-lg" />
              <SkeletonBlock className="h-16 w-full rounded-lg" />
              <SkeletonBlock className="h-24 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export function OrderConfirmationSkeleton() {
  return (
    <main className="min-h-screen bg-canvas py-12">
      <div className="container max-w-4xl space-y-6">
        <SkeletonBlock className="h-4 w-32" />
        <div className="rounded-xl border border-hairline bg-surface p-8 space-y-4">
          <SkeletonBlock className="h-8 w-64" />
          <SkeletonBlock className="h-4 w-48" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
            <SkeletonBlock className="h-20 w-full rounded-lg" />
            <SkeletonBlock className="h-20 w-full rounded-lg" />
            <SkeletonBlock className="h-20 w-full rounded-lg" />
          </div>
        </div>
      </div>
    </main>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="bg-cardBackground border border-borderColor/40 p-6 rounded-lg space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="space-y-2 flex-1">
                <AdminSkeletonBlock className="h-3.5 w-24" />
                <AdminSkeletonBlock className="h-7 w-28" />
              </div>
              <AdminSkeletonBlock className="h-9 w-9 rounded-lg" />
            </div>
            <AdminSkeletonBlock className="h-3.5 w-20" />
          </div>
        ))}
      </div>

      <div className="bg-cardBackground border border-borderColor/40 p-6 rounded-lg space-y-4">
        <div className="flex items-center justify-between">
          <AdminSkeletonBlock className="h-6 w-36" />
          <AdminSkeletonBlock className="h-4 w-16" />
        </div>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="grid grid-cols-6 gap-4 py-3 border-b border-borderColor/20 last:border-b-0"
            >
              <AdminSkeletonBlock className="h-4 w-24" />
              <AdminSkeletonBlock className="h-4 w-32" />
              <AdminSkeletonBlock className="h-4 w-16" />
              <AdminSkeletonBlock className="h-4 w-20" />
              <AdminSkeletonBlock className="h-5 w-20 rounded-full" />
              <AdminSkeletonBlock className="h-4 w-8" />
            </div>
          ))}
        </div>
      </div>

      <div className="bg-cardBackground border border-borderColor/40 p-6 rounded-lg space-y-3">
        <AdminSkeletonBlock className="h-5 w-40" />
        <AdminSkeletonBlock className="h-14 w-full" />
        <AdminSkeletonBlock className="h-14 w-full" />
      </div>
    </div>
  );
}

export function AdminTableRowSkeletons({ rows = 6, cols = 6 }) {
  return Array.from({ length: rows }).map((_, rowIdx) => (
    <tr key={rowIdx} className="border-b border-borderColor/20">
      {Array.from({ length: cols }).map((__, colIdx) => (
        <td key={colIdx} className="p-4">
          <AdminSkeletonBlock
            className={`h-4 ${colIdx === 0 ? 'w-28' : colIdx === cols - 1 ? 'w-14' : 'w-20'}`}
          />
        </td>
      ))}
    </tr>
  ));
}

export function AdminCardListSkeleton({ rows = 5 }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <AdminSkeletonBlock className="h-7 w-48" />
          <AdminSkeletonBlock className="h-4 w-64" />
        </div>
        <AdminSkeletonBlock className="h-10 w-36 rounded-lg" />
      </div>
      <div className="bg-cardBackground border border-borderColor/40 rounded-lg p-6 space-y-4">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center justify-between gap-4 py-3 border-b border-borderColor/20 last:border-b-0">
            <div className="space-y-2 flex-1">
              <AdminSkeletonBlock className="h-4 w-1/3" />
              <AdminSkeletonBlock className="h-3.5 w-1/2" />
            </div>
            <AdminSkeletonBlock className="h-8 w-24 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}

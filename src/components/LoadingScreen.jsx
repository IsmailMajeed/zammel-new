import { ProductGridSkeleton, SkeletonBlock } from '@/components/ui/Skeletons';

export default function LoadingScreen() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <div className="border-b border-hairline bg-canvas">
        <div className="container flex items-center justify-between h-16">
          <SkeletonBlock className="h-5 w-20" />
          <SkeletonBlock className="h-5 w-28" />
          <SkeletonBlock className="h-8 w-24 rounded-lg" />
        </div>
      </div>
      <div className="container py-12 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <SkeletonBlock className="h-6 w-44" />
            <SkeletonBlock className="h-12 w-full max-w-xl" />
            <SkeletonBlock className="h-12 w-3/4 max-w-lg" />
            <SkeletonBlock className="h-4 w-full max-w-md" />
            <div className="flex gap-3 pt-2">
              <SkeletonBlock className="h-11 w-40 rounded-lg" />
              <SkeletonBlock className="h-11 w-32 rounded-lg" />
            </div>
          </div>
          <div className="lg:col-span-5">
            <SkeletonBlock className="aspect-[4/5] w-full rounded-xl" />
          </div>
        </div>
        <ProductGridSkeleton count={4} />
      </div>
    </div>
  );
}

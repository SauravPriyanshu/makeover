import { Card, Skeleton } from '@/components/ui';

export default function PortfolioLoading() {
  return (
    <section className="section-studio" aria-busy="true" aria-label="Loading portfolio">
      <div className="container-studio space-y-10">
        <div className="max-w-2xl space-y-3">
          <Skeleton variant="line" className="w-24" />
          <Skeleton variant="heading" className="h-12 w-72" />
          <Skeleton variant="line" className="w-full max-w-lg" />
        </div>

        <Card tone="white" padding="md" className="space-y-4">
          <div className="flex flex-col gap-4 md:flex-row md:justify-between">
            <Skeleton variant="line" className="h-12 md:w-96" />
            <Skeleton variant="line" className="h-12 w-44" />
          </div>
          <div className="flex flex-wrap gap-2 border-t border-sand pt-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} variant="pill" />
            ))}
          </div>
        </Card>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} tone="white" padding="none" className="overflow-hidden">
              <Skeleton variant="block" className="rounded-none" />
              <div className="space-y-2 p-4">
                <Skeleton variant="line" className="w-1/3" />
                <Skeleton variant="heading" className="h-6 w-3/4" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

import type { Metadata } from 'next';
import { lookSortSchema, PORTFOLIO_CATEGORIES, type LookSort } from '@makeover/shared';
import { getLooks } from '@/lib/data';
import { PageTransition } from '@/components/motion';
import { PortfolioBrowser } from '@/components/portfolio';

export const metadata: Metadata = {
  title: 'Portfolio',
  description:
    'Explore bridal, engagement, reception, haldi, mehendi, sangeet, party, and editorial looks by Amrita Gupta Makeover Studio.',
};

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

export default async function PortfolioPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  const activeCategory = firstParam(resolved.category) || 'all';
  const activeSearch = firstParam(resolved.q);
  const rawSort = firstParam(resolved.sort);
  const parsedSort = lookSortSchema.safeParse(rawSort);
  const activeSort: LookSort = parsedSort.success ? parsedSort.data : 'featured';
  const rawPage = Number(firstParam(resolved.page));
  const activePage = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const data = await getLooks({
    category: activeCategory,
    search: activeSearch,
    sort: activeSort,
    page: activePage,
    pageSize: 6,
  });

  return (
    <PageTransition>
      <section className="section-studio">
      <div className="container-studio space-y-10 md:space-y-12">
        <header className="max-w-2xl space-y-3">
          <p className="text-sm font-medium tracking-[0.1em] uppercase text-bronze-deep">
            Portfolio
          </p>
          <h1>Explore the looks</h1>
          <p className="text-base text-espresso-muted sm:text-lg">
            Filter by occasion, search by finish or hair, and save your favourites to share when you
            enquire.
          </p>
        </header>

        <PortfolioBrowser
          data={data}
          categories={PORTFOLIO_CATEGORIES}
          activeCategory={activeCategory}
          activeSearch={activeSearch}
          activeSort={activeSort}
          activePage={activePage}
        />
      </div>
      </section>
    </PageTransition>
  );
}

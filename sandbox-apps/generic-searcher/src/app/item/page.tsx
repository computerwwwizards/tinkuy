'use client';

import React, { use, useMemo, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Paper } from '@computerwwwizards/example-ui';
import { ErrorBoundary } from 'react-error-boundary';
import { useIoc } from '../ioc';
import { itemDetailServiceToken } from '../tokens';
import { ItemDetailDto } from '../../services/item-detail-acl';
import { NetworkErrorFallback } from '../../components/NetworkErrorFallback';

interface ItemDetailContentProps {
  detailPromise: Promise<ItemDetailDto | null>;
}

function ItemDetailContent({ detailPromise }: ItemDetailContentProps) {
  const item = use(detailPromise);

  if (!item) {
    return (
      <Paper className="p-8 text-center text-gray-300 space-y-4">
        <p className="text-xl font-semibold">Item not found</p>
        <div>
          <Link href="/" className="text-red-400 hover:underline">
            &larr; Back to list
          </Link>
        </div>
      </Paper>
    );
  }

  return (
    <Paper className="p-8 text-center max-w-md mx-auto space-y-4">
      <div
        className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full text-4xl ${item.bgClass} ${item.textClass}`}
        aria-hidden="true"
      >
        {item.emoji}
      </div>
      <h1 className="text-3xl font-bold text-gray-900">{item.name}</h1>
      <p className="text-sm font-semibold text-gray-600">
        {item.formattedNumber} · {item.category} · {item.region}
      </p>
      <p className="text-gray-700">{item.description}</p>
      <ul className="flex flex-wrap justify-center gap-2">
        {item.traits.map((trait) => (
          <li key={trait} className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700">
            {trait}
          </li>
        ))}
      </ul>
      <div>
        <Link href="/" className="text-red-600 hover:underline text-sm">
          &larr; Back to list
        </Link>
      </div>
    </Paper>
  );
}

function ItemDetailSkeleton() {
  return (
    <Paper className="p-8 text-center max-w-md mx-auto animate-pulse space-y-4">
      <div className="h-8 bg-gray-300 rounded w-1/2 mx-auto" />
      <div className="h-4 bg-gray-200 rounded w-1/4 mx-auto" />
    </Paper>
  );
}

export default function Page() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const { assembler } = useIoc();
  const itemDetailService = assembler.get(itemDetailServiceToken);
  const [retryAttempt, setRetryAttempt] = useState(0);

  const detailPromise = useMemo(() => {
    if (!id) return Promise.resolve(null);
    return itemDetailService.getItemById(id);
  }, [itemDetailService, id, retryAttempt]);

  return (
    <main className="p-4 max-w-[64rem] mx-auto min-h-screen flex flex-col justify-center items-center">
      <ErrorBoundary
        key={`${id}:${retryAttempt}`}
        fallbackRender={() => (
          <NetworkErrorFallback
            onRetry={() => setRetryAttempt((attempt) => attempt + 1)}
          />
        )}
      >
        <Suspense fallback={<ItemDetailSkeleton />}>
          <ItemDetailContent detailPromise={detailPromise} />
        </Suspense>
      </ErrorBoundary>
    </main>
  );
}

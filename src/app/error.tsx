'use client';

import { useEffect } from 'react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';

export default function ErrorPage({ statusCode }) {
  useEffect(() => {
    if (statusCode === 404) {
      document.title = 'Page Not Found';
    } else {
      document.title = 'An Error Occurred';
    }
  }, [statusCode]);

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-md text-center">
        <div className="mx-auto h-12 w-12 text-primary" />
        <h1 className="mt-4 text-6xl font-bold tracking-tight text-foreground sm:text-7xl">
          Oops
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          {"  Oops, it looks like the page you're looking for doesn't exist."}
        </p>
        <div className="mt-6">
          <Link
            href="/"
            className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            prefetch={false}>
            Go to Homepage
          </Link>
        </div>
      </div>
    </div>
  );
}

export async function getServerSideProps({ res, err }) {
  const statusCode = res?.statusCode || err?.statusCode || 500;
  return { props: { statusCode } };
}

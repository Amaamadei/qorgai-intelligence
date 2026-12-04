'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function NetworkPage() {
  const router = useRouter();
  useEffect(() => { router.push('/?tab=network'); }, [router]);
  return null;
}
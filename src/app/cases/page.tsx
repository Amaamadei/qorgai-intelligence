'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CasesPage() {
  const router = useRouter();
  useEffect(() => { router.push('/?tab=list'); }, [router]);
  return null;
}
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AIAnalystPage() {
  const router = useRouter();
  useEffect(() => { router.push('/?tab=ai'); }, [router]);
  return null;
}
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ImportRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    const targetTab = tab === 'prompt' || tab === 'maker' ? tab : 'import';
    router.replace(`/create?tab=${targetTab}`);
  }, [router]);

  return null;
}

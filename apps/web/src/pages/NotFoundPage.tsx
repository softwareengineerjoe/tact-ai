import { useEffect } from 'react';

import { NotFoundState } from '@/components/shared';

export function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page not found · TACT AI';
  }, []);
  return <NotFoundState asPage />;
}

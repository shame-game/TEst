import '@/style/index.css'
import { Suspense } from 'react';
import Loading from '@/components/UI/(All)/Loading/index.js';

export default async function RootLayout({ children }) {
  return (
    <Suspense fallback={<Loading />}>
      {children}
    </Suspense>
  );
}

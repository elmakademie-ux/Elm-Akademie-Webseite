import Head from 'expo-router/head';

import { t } from '@/i18n';

export function PageTitle({ title }: { title: string }) {
  return (
    <Head>
      <title>{`${title} | ${t.brand.name}`}</title>
    </Head>
  );
}

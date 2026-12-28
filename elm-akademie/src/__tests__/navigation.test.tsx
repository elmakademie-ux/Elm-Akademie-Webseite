import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import { navItems } from '@/components/navigation/nav-items';
import { learningModules } from '@/features/learning/catalog';
import { t } from '@/i18n';

const heading = (name: string) => screen.findByRole('heading', { name });

test('has the five sections from the brief', () => {
  expect(navItems.map((item) => item.label)).toEqual([
    'Home',
    'Lernen',
    'AI Lehrer',
    'Prüfungen',
    'Profil',
  ]);
});

test('the dashboard shows no invented progress', async () => {
  await renderRouter('./src/app');
  expect(await heading(t.home.title)).toBeOnTheScreen();
  expect(screen.getAllByText(t.progress.noData)).toHaveLength(4);
  expect(screen.queryByText(/\d+ %/)).toBeNull();
});

test.each([
  ['Lernen', '/lernen', t.lernen.title],
  ['AI Lehrer', '/ai-lehrer', t.aiLehrer.pendingTitle],
  ['Prüfungen', '/pruefungen', t.pruefungen.pendingTitle],
  ['Profil', '/profil', t.profil.title],
])('%s opens %s', async (label, path, title) => {
  await renderRouter('./src/app');
  await fireEvent.press(screen.getByRole('link', { name: label }));
  expect(await heading(title)).toBeOnTheScreen();
  expect(screen).toHavePathname(path);
});

test.each(learningModules.map((module) => module.id))('module %s has a page', async (id) => {
  await renderRouter('./src/app', { initialUrl: `/lernen/${id}` });
  expect(await heading(t.modules[id].title)).toBeOnTheScreen();
});

test('unknown modules and pages are handled', async () => {
  await renderRouter('./src/app', { initialUrl: '/lernen/unbekannt' });
  expect(await heading(t.lernen.notFoundTitle)).toBeOnTheScreen();
  await renderRouter('./src/app', { initialUrl: '/unbekannt' });
  expect(await heading(t.notFound.title)).toBeOnTheScreen();
});

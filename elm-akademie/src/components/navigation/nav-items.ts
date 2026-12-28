import type { Href } from 'expo-router';

import type { IconName } from '@/components/ui';
import { t } from '@/i18n';

type NavItem = { name: string; href: Href; label: string; icon: IconName };

/** The main navigation. Each `href` needs a matching route in `src/app/(tabs)`. */
export const navItems: readonly NavItem[] = [
  { name: 'home', href: '/', label: t.nav.home, icon: 'home' },
  { name: 'lernen', href: '/lernen', label: t.nav.lernen, icon: 'learn' },
  { name: 'ai-lehrer', href: '/ai-lehrer', label: t.nav.aiLehrer, icon: 'aiTeacher' },
  { name: 'pruefungen', href: '/pruefungen', label: t.nav.pruefungen, icon: 'exams' },
  { name: 'profil', href: '/profil', label: t.nav.profil, icon: 'profile' },
];

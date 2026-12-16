import { GraduationCap } from 'lucide-react';
import { frontendEnv } from './env';

export const brand = {
  name: frontendEnv.appName,
  Logo: GraduationCap,
  accent: 'blue',
} as const;

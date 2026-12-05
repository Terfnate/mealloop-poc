import type { Metadata } from 'next';
import { Story } from '@/components/Story';

export const metadata: Metadata = { title: 'MealLoop: quick tour' };

export default function QuickPage() {
  return <Story />;
}

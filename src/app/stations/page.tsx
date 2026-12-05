import type { Metadata } from 'next';
import { Stations } from '@/components/Stations';
import './stations.css';

export const metadata: Metadata = { title: 'MealLoop: the full story, station by station' };

export default function StationsPage() {
  return <Stations />;
}

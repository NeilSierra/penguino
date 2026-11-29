'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { AppShell } from '@/components/AppShell';
import { PromptBuilder } from '@/components/PromptBuilder';
import { getAttempts, getUserStats } from '@/lib/storage';
import type { QuizAttempt, UserStats } from '@/types/quiz';

const CsvImporter = dynamic(
  () => import('@/components/CsvImporter').then((m) => m.CsvImporter),
  { ssr: false }
);

export default function PromptPage() {
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [stats, setStats] = useState<UserStats>({
    bestStreak: 0,
    quizzesCompleted: 0,
  });
  const [showImporter, setShowImporter] = useState(false);

  useEffect(() => {
    setAttempts(getAttempts());
    setStats(getUserStats());
  }, []);

  return (
    <AppShell
      stats={stats}
      recentAttempts={attempts}
      onOpenImporter={() => setShowImporter(true)}
    >
      <PromptBuilder />
      {showImporter && (
        <CsvImporter
          onClose={() => setShowImporter(false)}
          onSaved={() => {
            setAttempts(getAttempts());
            setStats(getUserStats());
          }}
        />
      )}
    </AppShell>
  );
}

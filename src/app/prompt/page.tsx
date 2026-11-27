'use client';

import React, { useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { CsvImporter } from '@/components/CsvImporter';
import { PromptBuilder } from '@/components/PromptBuilder';
import { getAttempts, getUserStats } from '@/lib/storage';
import type { QuizAttempt, UserStats } from '@/types/quiz';

export default function PromptPage() {
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [stats, setStats] = useState<UserStats>({
    totalXp: 0,
    currentStreakDays: 0,
    lastStudyDate: null,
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

'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { FileSpreadsheet } from 'lucide-react';

const CsvImporter = dynamic(
  () => import('@/components/CsvImporter').then((m) => m.CsvImporter),
  { ssr: false }
);

function hasDraggedFiles(e: DragEvent): boolean {
  const types = e.dataTransfer?.types;
  if (!types) return false;
  return Array.from(types).includes('Files');
}

function isInsideImporter(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest('[data-importer-root="true"]'));
}

export function GlobalFileDropZone() {
  const [isDragging, setIsDragging] = useState(false);
  const [droppedFile, setDroppedFile] = useState<{ text: string; fileName: string } | null>(null);
  const dragDepthRef = useRef(0);

  useEffect(() => {
    const handleDragEnter = (e: DragEvent) => {
      if (!hasDraggedFiles(e) || isInsideImporter(e.target)) return;
      e.preventDefault();
      dragDepthRef.current += 1;
      setIsDragging(true);
    };

    const handleDragOver = (e: DragEvent) => {
      if (!hasDraggedFiles(e) || isInsideImporter(e.target)) return;
      e.preventDefault();
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = 'copy';
      }
    };

    const handleDragLeave = (e: DragEvent) => {
      if (!hasDraggedFiles(e)) return;
      dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
      if (dragDepthRef.current === 0) {
        setIsDragging(false);
      }
    };

    const handleDrop = async (e: DragEvent) => {
      dragDepthRef.current = 0;
      setIsDragging(false);

      if (!hasDraggedFiles(e) || isInsideImporter(e.target)) return;
      e.preventDefault();

      const file = e.dataTransfer?.files?.[0];
      if (!file) return;

      const text = await file.text();
      setDroppedFile({ text, fileName: file.name });
    };

    window.addEventListener('dragenter', handleDragEnter);
    window.addEventListener('dragover', handleDragOver);
    window.addEventListener('dragleave', handleDragLeave);
    window.addEventListener('drop', handleDrop);

    return () => {
      window.removeEventListener('dragenter', handleDragEnter);
      window.removeEventListener('dragover', handleDragOver);
      window.removeEventListener('dragleave', handleDragLeave);
      window.removeEventListener('drop', handleDrop);
    };
  }, []);

  return (
    <>
      {isDragging && (
        <div className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center bg-[#042C60]/45 p-6 backdrop-blur-[2px]">
          <div className="flex w-full max-w-md flex-col items-center justify-center rounded-[24px] border-3 border-dashed border-[#1CB0F6] bg-[#DDF4FF]/95 p-8 text-center shadow-[0_10px_30px_rgba(0,0,0,0.2)] dark:bg-[#163447]/95">
            <FileSpreadsheet className="mb-3 h-12 w-12 text-[#1899D6] dark:text-[#84D8FF]" strokeWidth={2.2} />
            <p className="font-display text-xl font-bold text-[#1899D6] dark:text-[#84D8FF]">
              Drop your file to import
            </p>
            <p className="mt-1.5 text-xs font-semibold text-[#3F5783] dark:text-[#9BB0BC]">
              Automatically detects JSON or CSV format
            </p>
          </div>
        </div>
      )}

      {droppedFile && (
        <CsvImporter
          initialFileData={droppedFile}
          onClose={() => setDroppedFile(null)}
          onSaved={() => setDroppedFile(null)}
        />
      )}
    </>
  );
}

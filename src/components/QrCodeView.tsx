'use client';

import React, { useMemo } from 'react';
import QRCode from 'qrcode';

interface QrCodeViewProps {
  value: string;
  size?: number;
}

export function QrCodeView({ value, size = 196 }: QrCodeViewProps) {
  const { modules, moduleCount } = useMemo(() => {
    const qr = QRCode.create(value, { errorCorrectionLevel: 'M' });
    return {
      modules: qr.modules.data,
      moduleCount: qr.modules.size,
    };
  }, [value]);

  const quietZone = 2;
  const total = moduleCount + quietZone * 2;

  const pathData = useMemo(() => {
    let d = '';
    for (let r = 0; r < moduleCount; r++) {
      for (let c = 0; c < moduleCount; c++) {
        if (modules[r * moduleCount + c]) {
          d += `M${c + quietZone},${r + quietZone}h1v1h-1z`;
        }
      }
    }
    return d;
  }, [modules, moduleCount]);

  return (
    <div className="inline-flex items-center justify-center rounded-2xl border-2 border-[#E5E5E5] bg-white p-3 dark:border-[#2B3F49]">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${total} ${total}`}
        role="img"
        aria-label="QR code for share link"
        shapeRendering="crispEdges"
      >
        <rect width={total} height={total} fill="#FFFFFF" />
        <path d={pathData} fill="#131F24" />
      </svg>
    </div>
  );
}

import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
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
    <View style={styles.wrap}>
      <Svg width={size} height={size} viewBox={`0 0 ${total} ${total}`}>
        <Rect width={total} height={total} fill="#FFFFFF" />
        <Path d={pathData} fill="#131F24" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

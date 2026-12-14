import QRCode from 'qrcode';
import { useMemo } from 'react';

/** QR code rendered locally as SVG (works offline). */
export function QrCode({ value, size = 140, color = '#141C2E' }: { value: string; size?: number; color?: string }) {
  const { n, cells } = useMemo(() => {
    const qr = QRCode.create(value, { errorCorrectionLevel: 'M' });
    const count = qr.modules.size;
    const out: [number, number][] = [];
    for (let y = 0; y < count; y++) for (let x = 0; x < count; x++) if (qr.modules.get(x, y)) out.push([x, y]);
    return { n: count, cells: out };
  }, [value]);
  const pad = 2;
  return (
    <svg width={size} height={size} viewBox={`${-pad} ${-pad} ${n + pad * 2} ${n + pad * 2}`} shapeRendering="crispEdges" role="img" aria-label="QR">
      <rect x={-pad} y={-pad} width={n + pad * 2} height={n + pad * 2} fill="#fff" />
      <path fill={color} d={cells.map(([x, y]) => `M${x} ${y}h1v1h-1z`).join('')} />
    </svg>
  );
}

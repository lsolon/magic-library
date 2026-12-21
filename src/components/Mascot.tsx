import React from 'react';

/**
 * Leão Leitor: mascote genérico (desenho próprio, sem relação com nenhuma marca ou escola).
 * Aparece só na versão da escola. Para trocar pela arte oficial, basta substituir este arquivo.
 */
export function Mascot({ size = 64, className = '' }: { size?: number; className?: string }) {
  const mane = ['#E8892B', '#F29A3C'];
  const spikes = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    return { x: 50 + Math.cos(a) * 36, y: 50 + Math.sin(a) * 36, c: mane[i % 2] };
  });
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Leão Leitor, o mascote" className={className}>
      {spikes.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r="13" fill={s.c} />)}
      <circle cx="50" cy="50" r="34" fill="#E8892B" />
      <circle cx="26" cy="30" r="9" fill="#F6C06A" /><circle cx="26" cy="30" r="4.5" fill="#E58A8A" />
      <circle cx="74" cy="30" r="9" fill="#F6C06A" /><circle cx="74" cy="30" r="4.5" fill="#E58A8A" />
      <circle cx="50" cy="54" r="26" fill="#FBD58B" />
      <ellipse cx="50" cy="62" rx="13" ry="10" fill="#FFF1D0" />
      <circle cx="40" cy="48" r="4.2" fill="#3B2A1A" /><circle cx="60" cy="48" r="4.2" fill="#3B2A1A" />
      <circle cx="41.4" cy="46.6" r="1.4" fill="#fff" /><circle cx="61.4" cy="46.6" r="1.4" fill="#fff" />
      <path d="M44 57 Q50 53 56 57 Q54 62 50 62 Q46 62 44 57Z" fill="#7A3E1D" />
      <path d="M50 62 V66 M50 66 Q45 70 41 67 M50 66 Q55 70 59 67" stroke="#7A3E1D" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M30 52 L22 50 M30 56 L22 57 M70 52 L78 50 M70 56 L78 57" stroke="#B3703A" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

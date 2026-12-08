export const tamano = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export function hace(ms) {
  if (!ms) return '';
  const s = Math.round((Date.now() - ms) / 1000);
  if (s < 60) return 'recién';
  if (s < 3600) return `hace ${Math.round(s / 60)} min`;
  if (s < 86400) return `hace ${Math.round(s / 3600)} h`;
  const d = Math.round(s / 86400);
  if (d < 30) return `hace ${d} día${d === 1 ? '' : 's'}`;
  return new Date(ms).toLocaleDateString('es-AR');
}

export const hora = (d) => (d ? d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : '');

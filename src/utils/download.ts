import type { Partner } from '../data/partners';

export function slugifyFilename(input: string, fallback = 'arquivo'): string {
  const clean = input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
  return clean || fallback;
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

function downloadFallbackCardPng(title: string): void {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 675;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#0D1322';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#414755';
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

  ctx.fillStyle = '#4F8EFF';
  ctx.fillRect(72, 84, 96, 8);

  ctx.fillStyle = '#FFB95F';
  ctx.font = '600 26px sans-serif';
  ctx.fillText('ANDERSON PROGRAMADOR • PARCEIROS', 72, 145);

  ctx.fillStyle = '#DDE2F8';
  ctx.font = '700 48px sans-serif';
  ctx.fillText(title.slice(0, 42), 72, 340);

  ctx.fillStyle = '#C1C6D7';
  ctx.font = '400 28px sans-serif';
  ctx.fillText('Sistemas Sob Medida & Design Gráfico', 72, 410);

  canvas.toBlob((blob) => {
    if (blob) {
      triggerBlobDownload(blob, `${slugifyFilename(title, 'parceiro')}.png`);
    }
  }, 'image/png');
}

export async function downloadMediaAsset(
  imageUrl: string,
  title: string
): Promise<void> {
  const baseName = slugifyFilename(title, 'midia-parceiro');

  if (!imageUrl) {
    downloadFallbackCardPng(title);
    return;
  }

  if (imageUrl.startsWith('/api/media/')) {
    try {
      const downloadUrl = `/api/download?url=${encodeURIComponent(
        imageUrl
      )}&filename=${encodeURIComponent(baseName)}`;
      const response = await fetch(downloadUrl);
      if (response.ok) {
        const blob = await response.blob();
        const ext = blob.type.split('/')[1]?.replace('mpeg', 'mp3') || 'bin';
        triggerBlobDownload(blob, `${baseName}.${ext}`);
        return;
      }
    } catch {
      // Fall back to direct anchor download
    }
  }

  try {
    const parsed = new URL(imageUrl);
    if (parsed.protocol === 'https:' && parsed.hostname === 'lh3.googleusercontent.com') {
      const downloadUrl = `/api/download?url=${encodeURIComponent(
        imageUrl
      )}&filename=${encodeURIComponent(`${baseName}.jpg`)}`;
      const response = await fetch(downloadUrl);
      if (!response.ok) {
        throw new Error('Falha ao baixar arquivo');
      }
      const blob = await response.blob();
      triggerBlobDownload(blob, `${baseName}.jpg`);
      return;
    }
  } catch {
    // Fall back to direct anchor download if proxy is unavailable
  }

  const link = document.createElement('a');
  link.href = imageUrl;
  link.download = baseName;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function downloadPartnerVCard(partner: Partner): void {
  const cleanPhone = partner.whatsapp.replace(/[^\d+]/g, '');
  const formattedPhone = cleanPhone.startsWith('55')
    ? `+${cleanPhone}`
    : `+55${cleanPhone}`;

  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${partner.name}`,
    `TITLE:${partner.role}`,
    `TEL;TYPE=CELL:${formattedPhone}`,
    `EMAIL:${partner.email}`,
    `NOTE:Parceiro Anderson Programador | Instagram: ${partner.instagram}`,
    'END:VCARD',
  ];

  const blob = new Blob([lines.join('\r\n')], {
    type: 'text/vcard;charset=utf-8',
  });
  triggerBlobDownload(blob, `${slugifyFilename(partner.name, 'contato')}.vcf`);
}

function escapeCsvCell(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function downloadPartnersCsv(partners: Partner[]): void {
  const header = ['Nome', 'Especialidade', 'WhatsApp', 'Instagram', 'E-mail'];
  const rows = partners.map((p) =>
    [p.name, p.role, p.whatsapp, p.instagram, p.email]
      .map(escapeCsvCell)
      .join(',')
  );

  const csvContent = '\uFEFF' + [header.join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], {
    type: 'text/csv;charset=utf-8',
  });
  triggerBlobDownload(blob, 'parceiros-anderson-programador.csv');
}

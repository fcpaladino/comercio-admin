const ACCEPT = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;

function toBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Não foi possível comprimir a imagem.'))), 'image/webp', quality);
  });
}

/**
 * Reduz a foto no navegador antes do envio: lado maior até 1920 px, WebP, e baixa a qualidade
 * (depois o tamanho) até ficar abaixo do limite. Fotos de celular de 5–10 MB chegam com ~300 KB.
 * O servidor revalida e recomprime de qualquer forma.
 */
export async function compressImage(file: File, maxSide = 1920, maxBytes = MAX_UPLOAD_BYTES * 0.9): Promise<File> {
  if (!ACCEPT.includes(file.type)) throw new Error(`"${file.name}" não é JPG, PNG ou WEBP.`);

  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => {
    throw new Error(`"${file.name}" está corrompida ou não pôde ser lida.`);
  });

  let side = Math.min(maxSide, Math.max(bitmap.width, bitmap.height));
  let blob: Blob | null = null;

  for (let attempt = 0; attempt < 4 && (!blob || blob.size > maxBytes); attempt += 1) {
    const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Seu navegador não conseguiu processar a imagem.');
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    // eslint-disable-next-line no-await-in-loop
    for (const q of [0.85, 0.72, 0.6, 0.5]) {
      // eslint-disable-next-line no-await-in-loop
      blob = await toBlob(canvas, q);
      if (blob.size <= maxBytes) break;
    }
    side = Math.round(side * 0.8);
  }
  bitmap.close();

  if (!blob || blob.size > MAX_UPLOAD_BYTES) throw new Error(`"${file.name}" continua acima de 2 MB. Use uma foto menor.`);
  return new File([blob], `${file.name.replace(/\.[^.]+$/, '') || 'foto'}.webp`, { type: 'image/webp' });
}

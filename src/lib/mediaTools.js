/**
 * Client-Side Media Processing Utilities for /admin Studio Uploads
 * - Zero server cost (runs privately in the browser)
 * - Zero public storefront bundle impact (@imgly/background-removal is dynamically imported ONLY on click)
 */

function loadImageFromBlob(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function canvasToWebpFile(canvas, baseName, quality = 0.9) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) return reject(new Error('Failed to export WebP image'));
        const cleanName = `${baseName.replace(/\.[^.]+$/, '')}.webp`;
        resolve(new File([blob], cleanName, { type: 'image/webp' }));
      },
      'image/webp',
      quality
    );
  });
}

/**
 * Finds the tight non-transparent bounding box of an RGBA image on canvas.
 */
function findAlphaBounds(ctx, width, height, alphaThreshold = 14) {
  const { data } = ctx.getImageData(0, 0, width, height);
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = data[(y * width + x) * 4 + 3];
      if (a > alphaThreshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return { x: 0, y: 0, w: width, h: height };
  }
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

/**
 * Fast phone-photo compressor: converts large iPhone/Android photos into crisp WebP (<250KB).
 */
export async function compressImageToWebp(file, maxDim = 1400) {
  if (!file || !file.type.startsWith('image/')) return file;
  const img = await loadImageFromBlob(file);
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);

  return canvasToWebpFile(canvas, file.name, 0.88);
}

/**
 * Free 1-Click Browser AI Background Removal + Showroom Auto-Framing:
 * - alignForRail=true  -> Exact 780x1000 transparent WebP with hanger hook flush at y=16px!
 * - alignForRail=false -> Cleanly trimmed transparent cutout centered with 6% studio margin!
 */
export async function removeBackgroundAndFormat(file, { alignForRail = false, onProgress } = {}) {
  onProgress?.('Loading studio cutout AI (first run takes ~10s)...');
  const { removeBackground } = await import('@imgly/background-removal');

  // Downscale huge 4000px phone photos first so browser AI runs in 2–4 seconds instead of 20s
  const preparedInput = await compressImageToWebp(file, 1280);

  onProgress?.('Removing background...');
  const cutoutBlob = await removeBackground(preparedInput, {
    progress: (key, current, total) => {
      if (total > 0) {
        const pct = Math.min(99, Math.round((current / total) * 100));
        if (key.includes('fetch')) {
          onProgress?.(`Preparing cutout AI (${pct}%)...`);
        } else {
          onProgress?.(`Removing background (${pct}%)...`);
        }
      }
    },
  });

  onProgress?.(alignForRail ? 'Aligning hanger hook to The Rail...' : 'Trimming studio cutout...');
  const cutoutImg = await loadImageFromBlob(cutoutBlob);

  // Draw onto temp canvas to measure tight non-transparent bounding box
  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = cutoutImg.width;
  srcCanvas.height = cutoutImg.height;
  const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
  srcCtx.drawImage(cutoutImg, 0, 0);

  const bounds = findAlphaBounds(srcCtx, srcCanvas.width, srcCanvas.height);

  if (alignForRail) {
    // Exact Mz-Khandies Rail standard: 780x1000 transparent canvas, hook top flush at y=16px
    const targetW = 780;
    const targetH = 1000;
    const topY = 16;
    const maxDrawW = targetW - 60;
    const maxDrawH = targetH - topY - 40;
    const scale = Math.min(maxDrawW / bounds.w, maxDrawH / bounds.h);
    const drawW = Math.round(bounds.w * scale);
    const drawH = Math.round(bounds.h * scale);
    const drawX = Math.round((targetW - drawW) / 2);

    const outCanvas = document.createElement('canvas');
    outCanvas.width = targetW;
    outCanvas.height = targetH;
    const outCtx = outCanvas.getContext('2d');
    outCtx.drawImage(
      srcCanvas,
      bounds.x,
      bounds.y,
      bounds.w,
      bounds.h,
      drawX,
      topY,
      drawW,
      drawH
    );

    return canvasToWebpFile(outCanvas, `rail-${file.name}`, 0.92);
  }

  // Standard transparent studio cutout (Caps, Streetwear, Lookbook pieces)
  const maxSide = 960;
  const padRatio = 0.06;
  const baseScale = Math.min(1, (maxSide * (1 - padRatio * 2)) / Math.max(bounds.w, bounds.h));
  const drawW = Math.round(bounds.w * baseScale);
  const drawH = Math.round(bounds.h * baseScale);
  const pad = Math.round(Math.max(drawW, drawH) * padRatio);

  const outCanvas = document.createElement('canvas');
  outCanvas.width = drawW + pad * 2;
  outCanvas.height = drawH + pad * 2;
  const outCtx = outCanvas.getContext('2d');
  outCtx.drawImage(srcCanvas, bounds.x, bounds.y, bounds.w, bounds.h, pad, pad, drawW, drawH);

  return canvasToWebpFile(outCanvas, `cutout-${file.name}`, 0.92);
}

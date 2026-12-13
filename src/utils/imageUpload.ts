import { authHeaders } from './authFetch';

/**
 * Compresses large camera/gallery images in the browser before uploading
 * so mobile essay submissions and exam illustrations load rapidly.
 */
export async function compressImageForUpload(
  file: File,
  maxDimension = 1600,
  quality = 0.82,
): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') {
    return file;
  }

  // Skip small files (< 350 KB)
  if (file.size < 350 * 1024) {
    return file;
  }

  try {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
      reader.readAsDataURL(file);
    });

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Không thể giải mã tệp ảnh.'));
      image.src = dataUrl;
    });

    const { width, height } = img;
    if (!width || !height) return file;

    const scale = Math.min(1, maxDimension / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0, targetW, targetH);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), 'image/jpeg', quality);
    });
    if (!blob || blob.size >= file.size) return file;

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
    return new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' });
  } catch {
    return file;
  }
}

export async function uploadImageAsset(
  file: File,
  endpoint: '/api/uploads/exam-image' | '/api/uploads/essay-image',
  token: string | null,
): Promise<string> {
  const prepared = await compressImageForUpload(file);
  const formData = new FormData();
  formData.append('image', prepared);

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: authHeaders(token),
    body: formData,
  });

  const data = (await res.json()) as { url?: string; error?: string };
  if (!res.ok || !data.url) {
    throw new Error(data.error || 'Không thể tải ảnh lên máy chủ lưu trữ.');
  }
  return data.url;
}

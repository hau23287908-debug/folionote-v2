export function authHeaders(token: string | null): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchProtectedBlobUrl(
  url: string,
  token: string | null,
): Promise<string> {
  const res = await fetch(url, {
    headers: authHeaders(token),
  });
  if (!res.ok) {
    throw new Error('Không thể tải tệp được bảo vệ từ máy chủ.');
  }
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}

export async function downloadProtectedFile(
  url: string,
  fileName: string,
  token: string | null,
): Promise<void> {
  const objectUrl = await fetchProtectedBlobUrl(url, token);
  try {
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    window.setTimeout(() => {
      URL.revokeObjectURL(objectUrl);
    }, 1500);
  }
}

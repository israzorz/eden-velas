export interface RequestMeta {
  ip: string;
  browser: string;
  os: string;
}

function truncate(value: string, max: number): string {
  return value.length > max ? value.slice(0, max) : value;
}

export function detectBrowser(userAgent: string): string {
  const ua = userAgent || '';
  if (/Edg\//i.test(ua)) return 'Microsoft Edge';
  if (/OPR\/|Opera/i.test(ua)) return 'Opera';
  if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) return 'Google Chrome';
  if (/Firefox\//i.test(ua)) return 'Mozilla Firefox';
  if (/Safari\//i.test(ua) && /Version\//i.test(ua)) return 'Safari';
  if (/curl\//i.test(ua)) return 'curl';
  if (/PostmanRuntime/i.test(ua)) return 'Postman';
  if (/node-fetch|undici/i.test(ua)) return 'Node HTTP';
  return ua ? 'Otro' : 'Desconocido';
}

export function detectOs(userAgent: string): string {
  const ua = userAgent || '';
  if (/Windows NT 10\.0/i.test(ua)) return 'Windows 10/11';
  if (/Windows NT/i.test(ua)) return 'Windows';
  if (/Android/i.test(ua)) return 'Android';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS';
  if (/Mac OS X|Macintosh/i.test(ua)) return 'macOS';
  if (/CrOS/i.test(ua)) return 'ChromeOS';
  if (/Linux/i.test(ua)) return 'Linux';
  return ua ? 'Otro' : 'Desconocido';
}

export function extractIp(request: {
  ip?: string;
  headers?: Record<string, unknown>;
  socket?: { remoteAddress?: string };
}): string {
  const forwarded = request.headers?.['x-forwarded-for'];
  const forwardedValue = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  const candidate =
    (typeof forwardedValue === 'string' ? forwardedValue.split(',')[0]?.trim() : '') ||
    request.ip ||
    request.socket?.remoteAddress ||
    'desconocida';
  return truncate(candidate.replace(/^::ffff:/, ''), 45);
}

export function requestMeta(request: {
  ip?: string;
  headers?: Record<string, unknown>;
  socket?: { remoteAddress?: string };
}): RequestMeta {
  const userAgent =
    (typeof request.headers?.['user-agent'] === 'string'
      ? (request.headers['user-agent'] as string)
      : '') || '';
  return {
    ip: extractIp(request),
    browser: truncate(detectBrowser(userAgent), 100),
    os: truncate(detectOs(userAgent), 100),
  };
}

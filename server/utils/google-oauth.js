export function getGoogleCallbackUrl(event, config) {
  const fallbackOrigin = config.public.appUrl;

  try {
    const requestUrl = getRequestURL(event);
    return new URL('/api/auth/google/callback', requestUrl.origin).toString();
  } catch {
    return new URL('/api/auth/google/callback', fallbackOrigin).toString();
  }
}

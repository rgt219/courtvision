/**
 * Tidies the address of an incoming request, before anything on the server reads it.
 * Repeated slashes at any point in the path become one: Angular reads "//about" as
 * another website and crashes. Returns null when the path can't be decoded (like "/%ff").
 */
export function cleanRequestPath(url: string): string | null {
  const queryAt = url.indexOf('?');
  const path = queryAt === -1 ? url : url.slice(0, queryAt);
  const query = queryAt === -1 ? '' : url.slice(queryAt);
  try {
    decodeURIComponent(path);
  } catch {
    return null;
  }
  return path.replace(/[/\\]{2,}/g, '/') + query;
}

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/**
 * New Supabase keys (sb_publishable_ / sb_secret_) are not JWTs and must only be
 * sent in the `apikey` header. Older client versions also copy them into
 * `Authorization: Bearer`, which the platform rejects. This fetch strips that
 * header when it holds a key (a signed-in user's JWT is left untouched).
 */
export const sbFetch: typeof fetch = (input, init) => {
  const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
  if (/^Bearer sb_(publishable|secret)_/.test(headers.get("Authorization") ?? "")) headers.delete("Authorization");
  return fetch(input, { ...init, headers });
};

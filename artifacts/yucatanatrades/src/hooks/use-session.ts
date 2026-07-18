const SESSION_KEY = "meridian_session";

export function hasSession(): boolean {
  try { return !!localStorage.getItem(SESSION_KEY); }
  catch { return false; }
}

export function setSession(): void {
  try { localStorage.setItem(SESSION_KEY, "user"); }
  catch {}
}

export function setDevSession(): void {
  try { localStorage.setItem(SESSION_KEY, "dev"); }
  catch {}
}

export function isDevSession(): boolean {
  try { return localStorage.getItem(SESSION_KEY) === "dev"; }
  catch { return false; }
}

export function clearSession(): void {
  try { localStorage.removeItem(SESSION_KEY); }
  catch {}
}

import { unescape } from 'node:querystring';

// Parameter names whose values are credential-like. Matched as a bounded segment
// (delimited by start/end or any non-alphanumeric) ANYWHERE in the name, not as a whole-name
// allowlist, so vendor-prefixed variants (X-Amz-Signature, my-api-key, request_signature)
// are masked too. The segment boundaries keep benign names that merely contain a keyword
// as a substring (keyword, monkey, design) from being redacted. For a redactor, biasing
// toward over-masking a benign param is far safer than leaking a real secret.
const CREDENTIAL_PARAM =
  /(^|[^a-z0-9])(x[-_]?)?(authorization|api[-_]?key|access[-_]?token|authtoken|clientsecret|token|secret|password|passwd|pwd|bearer|jwt|auth|credential|signature|sig|key)([^a-z0-9]|$)/i;

// A camelCase hump is a word boundary too (authToken -> auth-Token). The name is also
// tested as written, so splitting can only add matches.
function isCredentialName(encoded: string): boolean {
  const name = unescape(encoded); // never throws, unlike decodeURIComponent
  const words = name.replace(/(?<=[a-z0-9])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])/g, '-');
  return CREDENTIAL_PARAM.test(name) || CREDENTIAL_PARAM.test(words);
}

// Mask everything after the first credential-like name= in one part of a URL, so a secret
// containing = ; ? # or / is hidden whole. An empty or padding-only value is left as is.
function redactPart(part: string): string {
  const pieces = part.split('=');
  const name = pieces.findIndex(isCredentialName);
  if (name === -1 || !pieces.slice(name + 1).some(Boolean)) return part;
  return [...pieces.slice(0, name + 1), 'REDACTED'].join('=');
}

// Redact credentials from a URL for display, so a secret embedded in an endpoint is not
// shown in /traceroot status output, screenshots, log files, or shared terminals. Covers
// userinfo (https://user:secret@host/...) and credential-like name=value pairs anywhere
// after it (https://host/traces?token=secret, #access_token=secret). The host/path/other
// params are kept — that is the point of the status line. A secret with no name= (such as
// /ingest/abc123) is not detected. A value that does not parse as a URL is returned
// unchanged.
export function redactUrlCredentials(raw: string): string {
  try {
    const url = new URL(raw);
    const original = url.href;
    url.username = '';
    url.password = '';
    // One part is everything before the query or fragment; after that, parts end at &.
    const redacted = url.href.replace(/^[^?#]*|[?#&][^&]*/g, redactPart);
    return redacted === original ? raw : redacted;
  } catch {
    return raw;
  }
}

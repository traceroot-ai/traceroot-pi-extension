// Parameter names whose values are credential-like. Matched as a bounded segment
// (delimited by start/end or a - / _ separator) ANYWHERE in the name, not as a whole-name
// allowlist, so vendor-prefixed variants (X-Amz-Signature, my-api-key, request_signature)
// are masked too. The segment boundaries keep benign names that merely contain a keyword
// as a substring (keyword, monkey, design) from being redacted. For a redactor, biasing
// toward over-masking a benign param is far safer than leaking a real secret.
const CREDENTIAL_PARAM =
  /(^|[-_])(x[-_]?)?(authorization|api[-_]?key|access[-_]?token|authtoken|clientsecret|token|secret|password|passwd|pwd|bearer|jwt|auth|credential|signature|sig|key)([-_]|$)/i;

// A camelCase hump is a word boundary too (authToken -> auth-Token). The name is also
// tested as written, so splitting can only add matches.
function isCredentialName(name: string): boolean {
  const words = name.replace(/([a-z0-9])([A-Z])|([A-Z])(?=[A-Z][a-z])/g, '$1$3-$2');
  return CREDENTIAL_PARAM.test(name) || CREDENTIAL_PARAM.test(words);
}

function decodeName(name: string): string {
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
}

// Mask credential values in name=value pairs anywhere in the text: path, matrix (;),
// hashbang (!), query or fragment. Only the value is replaced; all else is kept as is.
// What ends a value depends on where it is: / ? # & ; in the path, # & ; in the query,
// and only & ; in the fragment. A ! can start a name but never ends a value, so a secret
// containing one is hidden whole.
// A raw # in a query value still ends it, so ?authToken=FA#KE leaves #KE visible.
//
// Known limits: this scan can hide harmless values when the name sounds secret, e.g.
// /s3/key=2026/part. We accept that, because hiding too much is safer than leaking.
// Unlabelled tokens in a path (no name=) are not detected.
function redactPairs(text: string): string {
  const pathEnd = text.search(/[?#]/);
  const hash = text.indexOf('#');
  let out = '';
  let copied = 0;
  for (const match of text.matchAll(/(?<=[/?#&;!])([^/?#&;!=]+)=/g)) {
    const start = match.index + match[0].length;
    if (start < copied || !isCredentialName(decodeName(match[1]!))) continue;
    const inPath = pathEnd === -1 || start < pathEnd;
    const inFragment = hash !== -1 && start > hash;
    const stop = inPath ? /[/?#&;]/g : inFragment ? /[&;]/g : /[#&;]/g;
    stop.lastIndex = start;
    const end = stop.exec(text)?.index ?? text.length;
    // Nothing to hide in an empty value or in trailing base64 padding.
    if (/^=*$/.test(text.slice(start, end))) continue;
    out += text.slice(copied, start) + 'REDACTED';
    copied = end;
  }
  return out + text.slice(copied);
}

// Redact credentials from a URL for display, so a secret embedded in an endpoint is not
// shown in /traceroot status output, screenshots, log files, or shared terminals. Covers
// userinfo (https://user:secret@host/...) and credential-like name=value pairs anywhere
// after it (https://host/traces?token=secret, #access_token=secret). The host/path/other
// params are kept — that is the point of the status line. A value that does not parse as a
// URL is returned unchanged (nothing to redact).
export function redactUrlCredentials(raw: string): string {
  try {
    const parsed = new URL(raw);
    let text = raw;
    if (parsed.username || parsed.password) {
      parsed.username = '';
      parsed.password = '';
      text = parsed.toString();
    }
    // Before the query pass: re-serialising the query encodes ; and !, which would hide
    // pairs nested inside another value from this scan.
    text = redactPairs(text);
    const url = new URL(text);
    let changed = false;
    for (const key of [...url.searchParams.keys()]) {
      if (isCredentialName(key)) {
        url.searchParams.set(key, 'REDACTED');
        changed = true;
      }
    }
    return changed ? url.toString() : text;
  } catch {
    return raw;
  }
}

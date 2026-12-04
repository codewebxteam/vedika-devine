import crypto from "crypto";

interface ServiceAccountCreds {
  projectId: string;
  clientEmail: string;
  privateKey: string;
}

interface CachedAccessToken {
  token: string;
  expiresAtMs: number;
  cacheKey: string;
}

interface CachedCerts {
  certs: Record<string, string>;
  expiresAtMs: number;
}

let cachedAccessToken: CachedAccessToken | null = null;
let cachedCerts: CachedCerts | null = null;

function getServiceAccount(): ServiceAccountCreds {
  const defaultProjectId =
    process.env.FIREBASE_PROJECT_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
    "vedika-e-com";

  const rawServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (rawServiceAccount && rawServiceAccount.trim()) {
    try {
      let cleanJson = rawServiceAccount.trim();
      if (
        (cleanJson.startsWith("'") && cleanJson.endsWith("'")) ||
        (cleanJson.startsWith('"') && cleanJson.endsWith('"') && cleanJson.includes('\\"'))
      ) {
        if (cleanJson.startsWith("'")) {
          cleanJson = cleanJson.slice(1, -1);
        }
      }
      const parsed = JSON.parse(cleanJson);
      const clientEmail = String(parsed.client_email || "").trim();
      const privateKey = String(parsed.private_key || "")
        .replace(/\\n/g, "\n")
        .trim();
      if (!clientEmail || !privateKey) {
        throw new Error("Missing client_email or private_key in JSON.");
      }
      return {
        projectId: String(parsed.project_id || defaultProjectId).trim(),
        clientEmail,
        privateKey,
      };
    } catch (err: any) {
      throw new Error(
        `Invalid FIREBASE_SERVICE_ACCOUNT_KEY JSON: ${err?.message || "parse failed"}`
      );
    }
  }

  const clientEmail = (process.env.FIREBASE_CLIENT_EMAIL || "").trim();
  const privateKey = (process.env.FIREBASE_PRIVATE_KEY || "")
    .replace(/\\n/g, "\n")
    .trim();

  if (clientEmail && privateKey) {
    return {
      projectId: defaultProjectId,
      clientEmail,
      privateKey,
    };
  }

  throw new Error(
    "Server Firebase Admin credentials are not configured. Set FIREBASE_SERVICE_ACCOUNT_KEY (or FIREBASE_CLIENT_EMAIL & FIREBASE_PRIVATE_KEY) in environment variables."
  );
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecodeToBuffer(b64u: string): Buffer {
  const padded = b64u.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64");
}

async function getGoogleAccessToken(creds: ServiceAccountCreds): Promise<string> {
  const cacheKey = `${creds.projectId}:${creds.clientEmail}`;
  if (
    cachedAccessToken &&
    cachedAccessToken.cacheKey === cacheKey &&
    cachedAccessToken.expiresAtMs > Date.now() + 60_000
  ) {
    return cachedAccessToken.token;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = base64UrlEncode(
    JSON.stringify({
      iss: creds.clientEmail,
      scope:
        "https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/identitytoolkit",
      aud: "https://oauth2.googleapis.com/token",
      iat: nowSec,
      exp: nowSec + 3600,
    })
  );
  const signingInput = `${header}.${payload}`;
  const signature = base64UrlEncode(
    crypto.createSign("RSA-SHA256").update(signingInput).sign(creds.privateKey)
  );
  const assertion = `${signingInput}.${signature}`;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${encodeURIComponent(
      assertion
    )}`,
  });

  const tokenData: any = await tokenRes.json().catch(() => ({}));
  if (!tokenRes.ok || !tokenData?.access_token) {
    throw new Error(
      tokenData?.error_description ||
        tokenData?.error ||
        `Failed to obtain Google OAuth2 access token (HTTP ${tokenRes.status}).`
    );
  }

  const expiresInSec = Number(tokenData.expires_in || 3600);
  cachedAccessToken = {
    token: String(tokenData.access_token),
    expiresAtMs: Date.now() + expiresInSec * 1000,
    cacheKey,
  };

  return cachedAccessToken.token;
}

async function getFirebasePublicCerts(
  forceRefresh = false
): Promise<Record<string, string>> {
  if (!forceRefresh && cachedCerts && cachedCerts.expiresAtMs > Date.now() + 30_000) {
    return cachedCerts.certs;
  }

  const res = await fetch(
    "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com"
  );
  if (!res.ok) {
    throw new Error(`Failed to fetch Firebase public certificates (HTTP ${res.status}).`);
  }

  const certs = (await res.json()) as Record<string, string>;
  const cc = res.headers.get("cache-control") || "";
  const match = cc.match(/max-age=(\d+)/i);
  const maxAgeSec = match ? Number(match[1]) : 3600;

  cachedCerts = {
    certs,
    expiresAtMs: Date.now() + Math.max(60, maxAgeSec) * 1000,
  };
  return certs;
}

export interface DecodedIdToken {
  uid: string;
  email?: string | null;
  auth_time?: number;
  [key: string]: any;
}

export interface AdminAuthAdapter {
  verifyIdToken: (idToken: string, checkRevoked?: boolean) => Promise<DecodedIdToken>;
}

export function getAdminAuth(): AdminAuthAdapter {
  const creds = getServiceAccount();

  return {
    async verifyIdToken(
      idToken: string,
      checkRevoked = false
    ): Promise<DecodedIdToken> {
      const parts = String(idToken || "").trim().split(".");
      if (parts.length !== 3) {
        throw new Error("Invalid Firebase ID token format.");
      }

      const [headerB64, payloadB64, sigB64] = parts;
      const header = JSON.parse(base64UrlDecodeToBuffer(headerB64).toString("utf8"));
      const payload = JSON.parse(base64UrlDecodeToBuffer(payloadB64).toString("utf8"));

      if (header?.alg !== "RS256" || !header?.kid) {
        throw new Error("Unsupported Firebase ID token algorithm or missing kid.");
      }

      const nowSec = Math.floor(Date.now() / 1000);
      if (payload?.aud !== creds.projectId) {
        throw new Error("Firebase ID token audience mismatch.");
      }
      if (payload?.iss !== `https://securetoken.google.com/${creds.projectId}`) {
        throw new Error("Firebase ID token issuer mismatch.");
      }
      if (typeof payload?.sub !== "string" || !payload.sub) {
        throw new Error("Firebase ID token missing subject.");
      }
      if (Number(payload?.exp || 0) <= nowSec - 60) {
        const expErr: any = new Error("Firebase ID token has expired.");
        expErr.code = "auth/id-token-expired";
        throw expErr;
      }
      if (Number(payload?.iat || 0) > nowSec + 300) {
        throw new Error("Firebase ID token issued in the future.");
      }

      let certs = await getFirebasePublicCerts(false);
      let certPem = certs[String(header.kid)];
      if (!certPem) {
        certs = await getFirebasePublicCerts(true);
        certPem = certs[String(header.kid)];
      }
      if (!certPem) {
        throw new Error("Unknown Firebase ID token signing key.");
      }

      const verified = crypto
        .createVerify("RSA-SHA256")
        .update(`${headerB64}.${payloadB64}`)
        .verify(certPem, base64UrlDecodeToBuffer(sigB64));

      if (!verified) {
        throw new Error("Invalid Firebase ID token signature.");
      }

      if (checkRevoked) {
        const accessToken = await getGoogleAccessToken(creds);
        const lookupRes = await fetch(
          `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(
            creds.projectId
          )}/accounts:lookup`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({ localId: [payload.sub] }),
          }
        );

        const lookupData: any = await lookupRes.json().catch(() => ({}));
        const userRecord = Array.isArray(lookupData?.users) ? lookupData.users[0] : null;
        if (!lookupRes.ok || !userRecord) {
          const nfErr: any = new Error("Firebase user record not found.");
          nfErr.code = "auth/user-not-found";
          throw nfErr;
        }
        if (userRecord.disabled) {
          const disErr: any = new Error("Firebase user account is disabled.");
          disErr.code = "auth/user-disabled";
          throw disErr;
        }
        const rawValidSince = Number(userRecord.validSince || 0);
        const validSinceSec =
          rawValidSince > 1e11 ? Math.floor(rawValidSince / 1000) : rawValidSince;
        const authTimeSec = Number(payload.auth_time || 0);
        if (validSinceSec > 0 && authTimeSec < validSinceSec) {
          const revErr: any = new Error("Firebase ID token has been revoked.");
          revErr.code = "auth/id-token-revoked";
          throw revErr;
        }
      }

      return {
        ...payload,
        uid: String(payload.sub),
        email: payload.email ? String(payload.email) : null,
      };
    },
  };
}

// --- Firestore REST Adapter ---

const INCREMENT_SYMBOL = "__vedika_firestore_increment__";

export class FieldValue {
  static increment(n: number) {
    return { [INCREMENT_SYMBOL]: true, delta: Number(n) };
  }
}

function isIncrementSentinel(val: any): val is { [INCREMENT_SYMBOL]: true; delta: number } {
  return Boolean(val && typeof val === "object" && val[INCREMENT_SYMBOL] === true);
}

export function encodeFirestoreValue(val: any): Record<string, any> {
  if (val === null) return { nullValue: null };
  if (typeof val === "boolean") return { booleanValue: val };
  if (typeof val === "number") {
    if (!Number.isFinite(val)) return { nullValue: null };
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (typeof val === "string") return { stringValue: val };
  if (Array.isArray(val)) {
    return {
      arrayValue: {
        values: val.filter((v) => v !== undefined).map(encodeFirestoreValue),
      },
    };
  }
  if (typeof val === "object") {
    return { mapValue: { fields: encodeFirestoreFields(val) } };
  }
  return { stringValue: String(val) };
}

export function encodeFirestoreFields(obj: Record<string, any>): Record<string, any> {
  const fields: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj || {})) {
    if (v === undefined) continue;
    fields[k] = encodeFirestoreValue(v);
  }
  return fields;
}

export function decodeFirestoreValue(val: Record<string, any>): any {
  if (!val || typeof val !== "object") return undefined;
  if ("nullValue" in val) return null;
  if ("booleanValue" in val) return Boolean(val.booleanValue);
  if ("integerValue" in val) return Number(val.integerValue);
  if ("doubleValue" in val) return Number(val.doubleValue);
  if ("stringValue" in val) return String(val.stringValue);
  if ("timestampValue" in val) return String(val.timestampValue);
  if ("arrayValue" in val) {
    const arr = Array.isArray(val.arrayValue?.values) ? val.arrayValue.values : [];
    return arr.map(decodeFirestoreValue);
  }
  if ("mapValue" in val) {
    return decodeFirestoreFields(val.mapValue?.fields || {});
  }
  return undefined;
}

export function decodeFirestoreFields(
  fields?: Record<string, any>
): Record<string, any> {
  const out: Record<string, any> = {};
  if (!fields) return out;
  for (const [k, v] of Object.entries(fields)) {
    out[k] = decodeFirestoreValue(v);
  }
  return out;
}

export interface DocSnapshotLike {
  exists: boolean;
  id: string;
  data: () => Record<string, any> | undefined;
}

export interface DocRefLike {
  id: string;
  collectionName: string;
  get: () => Promise<DocSnapshotLike>;
  set: (data: Record<string, any>) => Promise<void>;
}

export interface QuerySnapshotLike {
  empty: boolean;
  docs: DocSnapshotLike[];
}

export interface TransactionLike {
  get: (ref: DocRefLike) => Promise<DocSnapshotLike>;
  set: (ref: DocRefLike, data: Record<string, any>) => void;
  update: (ref: DocRefLike, data: Record<string, any>) => void;
  delete: (ref: DocRefLike) => void;
}

export interface FirestoreAdapter {
  collection: (collectionName: string) => {
    doc: (docId?: string) => DocRefLike;
    where: (
      field: string,
      op: "==",
      value: any
    ) => {
      limit: (count: number) => {
        get: () => Promise<QuerySnapshotLike>;
      };
    };
  };
  runTransaction: <T>(fn: (tx: TransactionLike) => Promise<T>) => Promise<T>;
}

function extractDocId(fullName: string): string {
  const parts = String(fullName || "").split("/");
  return parts[parts.length - 1] || "";
}

export function getAdminDb(): FirestoreAdapter {
  const creds = getServiceAccount();
  const baseDocUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    creds.projectId
  )}/databases/(default)/documents`;
  const docResourcePrefix = `projects/${creds.projectId}/databases/(default)/documents`;

  const fetchDoc = async (
    collectionName: string,
    docId: string,
    transactionId?: string
  ): Promise<DocSnapshotLike> => {
    const accessToken = await getGoogleAccessToken(creds);
    const txParam = transactionId
      ? `?transaction=${encodeURIComponent(transactionId)}`
      : "";
    const url = `${baseDocUrl}/${encodeURIComponent(
      collectionName
    )}/${encodeURIComponent(docId)}${txParam}`;

    const res = await fetch(url, {
      method: "GET",
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (res.status === 404) {
      return { exists: false, id: docId, data: () => undefined };
    }

    const json: any = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(
        json?.error?.message || `Firestore get failed (HTTP ${res.status}).`
      );
    }

    const decoded = decodeFirestoreFields(json.fields);
    return {
      exists: true,
      id: docId,
      data: () => decoded,
    };
  };

  return {
    collection(collectionName: string) {
      return {
        doc(docId?: string): DocRefLike {
          const resolvedId =
            docId && docId.trim()
              ? docId.trim()
              : crypto.randomBytes(15).toString("base64url").slice(0, 20);

          return {
            id: resolvedId,
            collectionName,
            get() {
              return fetchDoc(collectionName, resolvedId);
            },
            async set(data: Record<string, any>) {
              const accessToken = await getGoogleAccessToken(creds);
              const url = `${baseDocUrl}/${encodeURIComponent(
                collectionName
              )}/${encodeURIComponent(resolvedId)}`;
              const res = await fetch(url, {
                method: "PATCH",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify({ fields: encodeFirestoreFields(data) }),
              });
              if (!res.ok) {
                const errJson: any = await res.json().catch(() => ({}));
                throw new Error(
                  errJson?.error?.message ||
                    `Firestore set failed (HTTP ${res.status}).`
                );
              }
            },
          };
        },

        where(field: string, _op: "==", value: any) {
          return {
            limit(count: number) {
              return {
                async get(): Promise<QuerySnapshotLike> {
                  const accessToken = await getGoogleAccessToken(creds);
                  const res = await fetch(`${baseDocUrl}:runQuery`, {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      Authorization: `Bearer ${accessToken}`,
                    },
                    body: JSON.stringify({
                      structuredQuery: {
                        from: [{ collectionId: collectionName }],
                        where: {
                          fieldFilter: {
                            field: { fieldPath: field },
                            op: "EQUAL",
                            value: encodeFirestoreValue(value),
                          },
                        },
                        limit: count,
                      },
                    }),
                  });

                  const rows: any = await res.json().catch(() => []);
                  if (!res.ok) {
                    throw new Error(
                      rows?.error?.message ||
                        `Firestore query failed (HTTP ${res.status}).`
                    );
                  }

                  const docs: DocSnapshotLike[] = [];
                  if (Array.isArray(rows)) {
                    for (const row of rows) {
                      if (row?.document?.name) {
                        const id = extractDocId(row.document.name);
                        const decoded = decodeFirestoreFields(row.document.fields);
                        docs.push({
                          exists: true,
                          id,
                          data: () => decoded,
                        });
                      }
                    }
                  }
                  return { empty: docs.length === 0, docs };
                },
              };
            },
          };
        },
      };
    },

    async runTransaction<T>(fn: (tx: TransactionLike) => Promise<T>): Promise<T> {
      const maxAttempts = 3;

      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        const accessToken = await getGoogleAccessToken(creds);
        const beginRes = await fetch(`${baseDocUrl}:beginTransaction`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ options: { readWrite: {} } }),
        });

        const beginJson: any = await beginRes.json().catch(() => ({}));
        if (!beginRes.ok || !beginJson?.transaction) {
          throw new Error(
            beginJson?.error?.message ||
              `Failed to begin Firestore transaction (HTTP ${beginRes.status}).`
          );
        }

        const transactionId = String(beginJson.transaction);
        const writes: any[] = [];

        const tx: TransactionLike = {
          get(ref: DocRefLike) {
            return fetchDoc(ref.collectionName, ref.id, transactionId);
          },
          set(ref: DocRefLike, data: Record<string, any>) {
            writes.push({
              update: {
                name: `${docResourcePrefix}/${ref.collectionName}/${ref.id}`,
                fields: encodeFirestoreFields(data),
              },
            });
          },
          update(ref: DocRefLike, data: Record<string, any>) {
            const docName = `${docResourcePrefix}/${ref.collectionName}/${ref.id}`;
            const plainFields: Record<string, any> = {};
            const fieldTransforms: any[] = [];

            for (const [k, v] of Object.entries(data || {})) {
              if (v === undefined) continue;
              if (isIncrementSentinel(v)) {
                fieldTransforms.push({
                  fieldPath: k,
                  increment: Number.isInteger(v.delta)
                    ? { integerValue: String(v.delta) }
                    : { doubleValue: v.delta },
                });
              } else {
                plainFields[k] = v;
              }
            }

            if (Object.keys(plainFields).length > 0) {
              writes.push({
                update: {
                  name: docName,
                  fields: encodeFirestoreFields(plainFields),
                },
                updateMask: { fieldPaths: Object.keys(plainFields) },
                currentDocument: { exists: true },
              });
            }

            if (fieldTransforms.length > 0) {
              writes.push({
                transform: {
                  document: docName,
                  fieldTransforms,
                },
              });
            }
          },
          delete(ref: DocRefLike) {
            writes.push({
              delete: `${docResourcePrefix}/${ref.collectionName}/${ref.id}`,
            });
          },
        };

        let result: T;
        try {
          result = await fn(tx);
        } catch (err) {
          await fetch(`${baseDocUrl}:rollback`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({ transaction: transactionId }),
          }).catch(() => {});
          throw err;
        }

        const commitRes = await fetch(`${baseDocUrl}:commit`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ transaction: transactionId, writes }),
        });

        if (commitRes.ok) {
          return result;
        }

        const commitJson: any = await commitRes.json().catch(() => ({}));
        const statusStr = String(commitJson?.error?.status || "");
        if ((commitRes.status === 409 || statusStr === "ABORTED") && attempt < maxAttempts) {
          continue;
        }

        throw new Error(
          commitJson?.error?.message ||
            `Firestore transaction commit failed (HTTP ${commitRes.status}).`
        );
      }

      throw new Error("Firestore transaction failed after retries.");
    },
  };
}

#!/usr/bin/env node
// Issue Folio offline license keys signed with the local P-256 private key.
// The extension verifies them with the embedded public key in app.js.
//
// Key layout (base64url, no padding):
//   payload || signature
// payload = JSON { v: 1, name, iat }
// signature = ECDSA P-256 / SHA-256 over the payload bytes
//
// Usage:
//   node tools/license.mjs "Alice"                 # one key for Alice
//   node tools/license.mjs --bulk recipients.txt   # one key per line
//   node tools/license.mjs --verify KEY            # verify a key locally
//
// The private key lives outside the repo at ~/.folio-license/private.pem.
// Never commit it, never paste it into the extension.

import { createPrivateKey, createPublicKey, sign, verify } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const LICENSE_DIR = join(homedir(), ".folio-license");
const PRIVATE_KEY_PATH = join(LICENSE_DIR, "private.pem");
const PUBLIC_KEY_PATH = join(LICENSE_DIR, "public.spki.b64");
const KEY_PREFIX = "FOLIO1";
const DEFAULT_OUT = resolve("dist", "folio-licenses.txt");

const b64url = (buffer) => Buffer.from(buffer).toString("base64url");
const fromB64url = (text) => Buffer.from(text, "base64url");

function loadPrivateKey() {
  if (!existsSync(PRIVATE_KEY_PATH)) {
    throw new Error(
      `missing private key at ${PRIVATE_KEY_PATH}\n` +
        "create it once with: node tools/license.mjs --init",
    );
  }
  return createPrivateKey(readFileSync(PRIVATE_KEY_PATH));
}

function loadPublicKey() {
  const der = fromB64url(readFileSync(PUBLIC_KEY_PATH, "utf8").trim());
  return createPublicKey({ key: der, format: "der", type: "spki" });
}

async function initKeypair() {
  const { generateKeyPairSync } = await import("node:crypto");
  const { privateKey, publicKey } = generateKeyPairSync("ec", {
    namedCurve: "P-256",
  });
  writeFileSync(
    PRIVATE_KEY_PATH,
    privateKey.export({ type: "pkcs8", format: "pem" }),
    { mode: 0o600 },
  );
  writeFileSync(
    PUBLIC_KEY_PATH,
    publicKey.export({ type: "spki", format: "der" }).toString("base64") + "\n",
  );
  console.log(`private key: ${PRIVATE_KEY_PATH}`);
  console.log("public SPKI base64:");
  console.log(readFileSync(PUBLIC_KEY_PATH, "utf8").trim());
  console.log("\nPaste the public key into FOLIO_LICENSE_PUBLIC_KEY in app.js.");
}

function issue(name, privateKey) {
  const payload = Buffer.from(
    JSON.stringify({ v: 1, name: String(name).trim().slice(0, 48), iat: Date.now() }),
    "utf8",
  );
  const signature = sign("sha256", payload, {
    key: privateKey,
    dsaEncoding: "ieee-p1363",
  });
  return `${KEY_PREFIX}.${b64url(payload)}.${b64url(signature)}`;
}

function verifyKey(key) {
  const parts = String(key).trim().split(".");
  if (parts.length !== 3 || parts[0] !== KEY_PREFIX) {
    return { ok: false, reason: "格式不正确" };
  }
  let payload;
  try {
    payload = fromB64url(parts[1]);
  } catch {
    return { ok: false, reason: "payload 无法解码" };
  }
  const ok = verify(
    "sha256",
    payload,
    { key: loadPublicKey(), dsaEncoding: "ieee-p1363" },
    fromB64url(parts[2]),
  );
  if (!ok) return { ok: false, reason: "签名不匹配" };
  try {
    return { ok: true, payload: JSON.parse(payload.toString("utf8")) };
  } catch {
    return { ok: false, reason: "payload 不是 JSON" };
  }
}

function parseArgs(argv) {
  const args = { names: [], bulk: null, out: DEFAULT_OUT, verify: null, init: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--init") args.init = true;
    else if (arg === "--bulk") args.bulk = argv[++i];
    else if (arg === "--out") args.out = resolve(argv[++i]);
    else if (arg === "--verify") args.verify = argv[++i];
    else if (arg === "--help" || arg === "-h") args.help = true;
    else args.names.push(arg);
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(
      [
        "Usage:",
        '  node tools/license.mjs "Alice"',
        "  node tools/license.mjs --bulk recipients.txt [--out dist/folio-licenses.txt]",
        "  node tools/license.mjs --verify KEY",
        "  node tools/license.mjs --init",
        "",
        "Recipients file: one name per line, # comments allowed.",
      ].join("\n"),
    );
    return 0;
  }

  if (args.init) {
    await initKeypair();
    return 0;
  }

  if (args.verify) {
    const result = verifyKey(args.verify);
    if (!result.ok) {
      console.error(`invalid: ${result.reason}`);
      return 1;
    }
    console.log(`valid: ${JSON.stringify(result.payload)}`);
    return 0;
  }

  const privateKey = loadPrivateKey();
  let names = args.names;

  if (args.bulk) {
    names = readFileSync(args.bulk, "utf8")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#"));
  }

  if (names.length === 0) {
    console.error("no recipient names; pass a name or --bulk file");
    return 1;
  }

  const lines = names.map((name) => `${name}\t${issue(name, privateKey)}`);
  for (const line of lines) console.log(line);

  if (lines.length > 1 || args.bulk) {
    writeFileSync(args.out, lines.join("\n") + "\n", "utf8");
    console.log(`\nwrote ${lines.length} key(s) to ${args.out}`);
    console.log("dist/ is gitignored; do not commit or screenshot this file.");
  }
  return 0;
}

process.exitCode = await main();

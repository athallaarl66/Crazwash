// tests/i18n-coverage.test.ts
//
// Every literal key passed to t() must have an English entry, so the English view
// cannot silently fall back to Indonesian copy.
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

import { translate } from "@/lib/i18n";

const root = process.cwd();
const files: string[] = [];

function walk(dir: string) {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);

    if (statSync(full).isDirectory()) {
      if (["node_modules", ".git", ".next"].includes(entry)) continue;
      walk(full);
    } else if (/\.tsx?$/.test(entry)) {
      files.push(full);
    }
  }
}

for (const dir of ["app", "components", "lib"]) walk(path.join(root, dir));

function literalKeys(): Map<string, string> {
  const keys = new Map<string, string>();

  for (const file of files) {
    if (file.includes(`${path.sep}i18n${path.sep}`)) continue;

    const text = readFileSync(file, "utf8");
    const rel = path.relative(root, file);

    for (const match of text.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)) {
      keys.set(JSON.parse(`"${match[1]}"`), rel);
    }
    for (const match of text.matchAll(/\bt\(\s*`([^`$\\]*)`/g)) {
      keys.set(match[1], rel);
    }
  }

  return keys;
}

/** Words that only occur in Indonesian copy; a gap containing one is a real miss. */
const INDONESIAN_MARKERS = [
  "tidak",
  "gagal",
  "belum",
  "sudah",
  "atau",
  "yang",
  "dengan",
  "untuk",
  "dari",
  "pada",
  "dan",
  "ini",
  "itu",
  "kembali",
  "jumlah",
  "lihat",
  "pesanan",
  "layanan",
  "pelanggan",
  "harga",
  "nama",
  "alamat",
  "tanggal",
  "cari",
  "simpan",
  "batal",
  "hapus",
  "tambah",
  "ubah",
  "silakan",
  "berhasil",
  "dibuat",
  "diperbarui",
  "dihapus",
  "wajib",
  "masukkan",
  "pilih",
  "hari",
  "waktu",
];

test("no Indonesian copy is left without an English entry", () => {
  const keys = literalKeys();
  assert.ok(keys.size > 100, `only ${keys.size} literal keys found`);

  const untranslated = [...keys]
    .filter(([key]) => {
      if (translate("en", key) !== key) return false;
      const words = key.toLowerCase().match(/[a-z]+/g) ?? [];
      return words.some((word) => INDONESIAN_MARKERS.includes(word));
    })
    .map(([key, file]) => `${key}  <- ${file}`);

  assert.deepEqual(untranslated, [], "Indonesian keys with no English entry");
});

test("placeholders in a key are preserved by the translation", () => {
  const keys = literalKeys();

  for (const [key] of keys) {
    const placeholders = [...key.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
    if (placeholders.length === 0) continue;

    const english = translate("en", key);
    for (const name of placeholders) {
      assert.ok(
        english.includes(`{${name}}`),
        `English "${english}" drops placeholder {${name}} from "${key}"`,
      );
    }
  }
});


// Standalone host for Leitor e Conversor PDF (slug leitor-e-conversor-pdf).
// Reuses the app's built server bundle (vendor/actions.js) and built client
// (public/), re-implementing the small part of the Muse space runtime used:
// POST /actions, ctx.db() (Drizzle + libsql over local SQLite),
// ctx.blobs (local files under data/blobs, served at /blobs/<key>),
// ctx.invalidateQueries() as no-op.
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { Actions } from "./vendor/dist/actions.js";
import { mkdirSync, existsSync, readFileSync, writeFileSync, rmSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { initRodada2 } from "./rodada2-server.ts";

const PORT = Number(process.env.PORT || 8787);
const ROOT = new URL(".", import.meta.url).pathname;
const DB_PATH = process.env.DB_PATH || ROOT + "data/app.db";
const CLIENT_DIR = ROOT + "public";
const BLOB_DIR = process.env.BLOB_DIR || ROOT + "data/blobs";
mkdirSync(ROOT + "data", { recursive: true });
mkdirSync(BLOB_DIR, { recursive: true });

const client = createClient({ url: `file:${DB_PATH}` });
const db = drizzle(client);
// Migrações aditivas e seguras pra banco existente: nunca apaga dados.
// Cria as tabelas se faltarem e adiciona só as colunas que ainda não existem
// (favoritos/pastas/progresso de 17/12 + lixeira e marcadores do pacote novo).
await client.executeMultiple(`CREATE TABLE IF NOT EXISTS files (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  mime TEXT NOT NULL,
  size INTEGER NOT NULL,
  blob_key TEXT NOT NULL,
  page_count INTEGER,
  favorite INTEGER NOT NULL DEFAULT 0,
  folder TEXT,
  last_opened_at INTEGER,
  last_page INTEGER NOT NULL DEFAULT 1,
  deleted_at INTEGER,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS bookmarks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  file_id INTEGER NOT NULL,
  page INTEGER NOT NULL,
  title TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS annotations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  file_id INTEGER NOT NULL,
  page INTEGER NOT NULL,
  kind TEXT NOT NULL,
  color TEXT NOT NULL,
  width REAL NOT NULL DEFAULT 0.006,
  points TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS ocr_pages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  file_id INTEGER NOT NULL,
  page INTEGER NOT NULL,
  text TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
`);
{
  const info = await client.execute("PRAGMA table_info(files)");
  const columns = new Set(info.rows.map((r: any) => String(r.name)));
  const wanted: Record<string, string> = {
    favorite: "INTEGER NOT NULL DEFAULT 0",
    folder: "TEXT",
    last_opened_at: "INTEGER",
    last_page: "INTEGER NOT NULL DEFAULT 1",
    deleted_at: "INTEGER",
    // v1.9 (ZIP): arquivo grande guardado em partes.
    part_count: "INTEGER NOT NULL DEFAULT 0",
  };
  for (const [name, type] of Object.entries(wanted)) {
    if (!columns.has(name)) {
      await client.execute(`ALTER TABLE files ADD COLUMN ${name} ${type}`);
    }
  }
}

// v1.9: traz os dados da rodada 2 (marcações, OCR, assinatura e ajustes
// guardados nas tabelas r2_*) pras tabelas do app atual, uma vez só.
// Nada é apagado: as tabelas r2_* continuam lá como reserva.
{
  const flag = await client.execute({
    sql: "SELECT value FROM app_settings WHERE key='migracao_r2_v19'",
    args: [],
  });
  const tabelas = await client.execute(
    "SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'r2_%'",
  );
  const temR2 = new Set(tabelas.rows.map((r: any) => String(r.name)));
  if (!flag.rows.length && temR2.size) {
    const agora = Date.now();
    if (temR2.has("r2_annotations")) {
      const rows = await client.execute("SELECT file_id, page, items, updated_at FROM r2_annotations");
      for (const r of rows.rows as any[]) {
        let items: any[] = [];
        try { items = JSON.parse(String(r.items)); } catch { items = []; }
        for (const it of Array.isArray(items) ? items : []) {
          const kind = ["highlight", "underline", "draw"].includes(it?.kind) ? it.kind : "draw";
          const pts = (Array.isArray(it?.points) ? it.points : [])
            .map((p: any) => Array.isArray(p)
              ? { x: Number(p[0]) || 0, y: Number(p[1]) || 0 }
              : { x: Number(p?.x) || 0, y: Number(p?.y) || 0 })
            .slice(0, 2000);
          if (!pts.length) continue;
          const largura = Number(it?.width);
          const width = Number.isFinite(largura) && largura > 0
            ? Math.min(0.1, Math.max(0.001, largura > 0.1 ? largura / 500 : largura))
            : 0.006;
          await client.execute({
            sql: "INSERT INTO annotations (file_id,page,kind,color,width,points,created_at) VALUES (?,?,?,?,?,?,?)",
            args: [Number(r.file_id), Number(r.page), kind, String(it?.color || "#ffd400").slice(0, 20), width, JSON.stringify(pts), Number(r.updated_at) || agora],
          });
        }
      }
    }
    if (temR2.has("r2_ocr")) {
      const rows = await client.execute("SELECT file_id, page, text, created_at FROM r2_ocr");
      for (const r of rows.rows as any[]) {
        const existe = await client.execute({
          sql: "SELECT id FROM ocr_pages WHERE file_id=? AND page=?",
          args: [Number(r.file_id), Number(r.page)],
        });
        if (!existe.rows.length) {
          await client.execute({
            sql: "INSERT INTO ocr_pages (file_id,page,text,updated_at) VALUES (?,?,?,?)",
            args: [Number(r.file_id), Number(r.page), String(r.text), Number(r.created_at) || agora],
          });
        }
      }
    }
    if (temR2.has("r2_kv")) {
      const rows = await client.execute("SELECT key, value FROM r2_kv");
      for (const r of rows.rows as any[]) {
        let valor: any = null;
        try { valor = JSON.parse(String(r.value)); } catch { valor = null; }
        if (String(r.key) === "signature" && valor?.png) {
          const png = String(valor.png).replace(/^data:image\/png;base64,/, "");
          await client.execute({
            sql: "INSERT INTO app_settings (key,value,updated_at) VALUES ('signature_png',?,?) ON CONFLICT(key) DO NOTHING",
            args: [png, agora],
          });
        }
        if (String(r.key) === "settings" && valor && typeof valor === "object") {
          const ajustes = {
            doublePage: !!valor.double,
            cropMargins: !!valor.crop,
            brightness: Number(valor.brightness) > 0 ? Number(valor.brightness) / 100 : 1,
          };
          await client.execute({
            sql: "INSERT INTO app_settings (key,value,updated_at) VALUES ('reader_settings',?,?) ON CONFLICT(key) DO NOTHING",
            args: [JSON.stringify(ajustes), agora],
          });
        }
      }
    }
    await client.execute({
      sql: "INSERT INTO app_settings (key,value,updated_at) VALUES ('migracao_r2_v19','1',?) ON CONFLICT(key) DO NOTHING",
      args: [agora],
    });
    console.log("[migracao] dados da rodada 2 trazidos pras tabelas novas (v1.9)");
  }
}

function blobPaths(key: string) {
  const safe = Buffer.from(key).toString("base64url");
  return { data: `${BLOB_DIR}/${safe}`, meta: `${BLOB_DIR}/${safe}.meta.json` };
}
const blobs = {
  async put(key: string, bytes: any, opts?: any) {
    const { data, meta } = blobPaths(key);
    const buf = Buffer.from(bytes);
    writeFileSync(data, buf);
    const etag = createHash("sha256").update(buf).digest("hex");
    writeFileSync(meta, JSON.stringify({ key, contentType: opts?.contentType || "application/octet-stream", size: buf.length, etag }));
    return { key, contentType: opts?.contentType || "application/octet-stream", size: buf.length, etag };
  },
  async head(key: string) {
    const { data, meta } = blobPaths(key);
    if (!existsSync(data) || !existsSync(meta)) return null;
    return JSON.parse(readFileSync(meta, "utf8"));
  },
  async getUrl(key: string) { return `/blobs/${encodeURIComponent(key)}`; },
  async delete(key: string) {
    const { data, meta } = blobPaths(key);
    rmSync(data, { force: true }); rmSync(meta, { force: true });
  },
  async list(prefix = "") {
    const out: any[] = [];
    for (const f of readdirSync(BLOB_DIR)) {
      if (!f.endsWith(".meta.json")) continue;
      try { const m = JSON.parse(readFileSync(`${BLOB_DIR}/${f}`, "utf8")); if (m.key.startsWith(prefix)) out.push(m); } catch {}
    }
    return out;
  },
};

const rodada2 = await initRodada2({ client, blobs, root: ROOT });
const handleRodada2 = rodada2.handle;

// No espaço, ctx.inference é a IA do Muse. No standalone não tem IA:
// o OCR roda local (tesseract português+inglês, igual à rodada 2) e o
// resto (dicionário/tradução de trecho e tradução de interface fora do
// dicionário embutido) falha curto — as ações já tratam isso e a
// interface segue nos 10 idiomas pelo dicionário embutido.
const inference = {
  async complete(prompt: string, opts?: any) {
    const imagens = opts?.images;
    if (Array.isArray(imagens) && imagens.length && imagens[0]?.dataBase64) {
      const bytes = new Uint8Array(Buffer.from(String(imagens[0].dataBase64), "base64"));
      const text = await rodada2.ocrRecognize(bytes);
      return { text };
    }
    throw new Error("Sem IA no servidor standalone.");
  },
};

const ctx: any = {
  slug: "leitor-e-conversor-pdf",
  invocationId: crypto.randomUUID(),
  spaceDir: CLIENT_DIR,
  db: () => db,
  blobs,
  inference,
  invalidateQueries: () => {},
  executePrivileged: async () => { throw new Error("privileged contracts are not available in the standalone host"); },
  viewer: undefined,
};

const MIME: Record<string,string> = {".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".webp":"image/webp",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml",".ico":"image/x-icon",".pdf":"application/pdf"};

// Fila única pra todo trabalho de PDF (ações da rodada 1 + /r2 da rodada 2):
// o mupdf (wasm) não aguenta operações intercaladas e corrompe o estado.
let pdfQueue: Promise<any> = Promise.resolve();
function serialized<T>(fn: () => Promise<T>): Promise<T> {
  const run = pdfQueue.then(fn, fn);
  pdfQueue = run.catch(() => {});
  return run;
}

const server = Bun.serve({
  port: PORT, hostname: "0.0.0.0",
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/health") return Response.json({ ok: true, app: "leitor-e-conversor-pdf", rodada: "zip-audiobox", versao: "1.9.1", actions: Object.keys(Actions) });
    if (url.pathname.startsWith("/r2/")) { const r = await serialized(() => handleRodada2(req, url)); if (r) return r; }
    if (url.pathname === "/actions" && req.method === "POST") {
      return serialized(async () => {
      let body: any;
      try { body = await req.json(); } catch { return Response.json({ error: "invalid JSON body" }, { status: 400 }); }
      const def: any = (Actions as any)[body?.action];
      if (!def) return Response.json({ error: `unknown action: ${String(body?.action)}` }, { status: 404 });
      try {
        const args = def.request ? def.request.parse(body.args ?? {}) : (body.args ?? {});
        const result = await def.handler({ ...ctx, invocationId: crypto.randomUUID() }, args);
        let data = result;
        try { if (def.response) data = def.response.parse(result); } catch { data = result; }
        return Response.json({ data });
      } catch (err: any) {
        const message = err?.issues ? `validation failed: ${JSON.stringify(err.issues).slice(0,500)}` : (err?.message || "action failed");
        console.error(`[actions] ${body?.action} failed:`, message);
        return Response.json({ error: message }, { status: 400 });
      }
      });
    }
    if (url.pathname.startsWith("/blobs/")) {
      const key = decodeURIComponent(url.pathname.slice(7));
      const head = await blobs.head(key);
      if (!head) return new Response("not found", { status: 404 });
      const { data } = blobPaths(key);
      const arquivo = Bun.file(data);
      // Range: abrir arquivo de dentro de um zip grande busca só os
      // bytes dele, sem baixar o zip inteiro.
      const range = req.headers.get("range");
      const m = range ? /^bytes=(\d*)-(\d*)$/.exec(range.trim()) : null;
      if (m && (m[1] !== "" || m[2] !== "")) {
        const total = arquivo.size;
        let inicio = m[1] === "" ? Math.max(0, total - Number(m[2])) : Number(m[1]);
        let fim = m[1] === "" || m[2] === "" ? total - 1 : Math.min(Number(m[2]), total - 1);
        if (!Number.isFinite(inicio) || !Number.isFinite(fim) || inicio > fim || inicio >= total) {
          return new Response("range not satisfiable", {
            status: 416,
            headers: { "content-range": `bytes */${total}` },
          });
        }
        return new Response(arquivo.slice(inicio, fim + 1), {
          status: 206,
          headers: {
            "content-type": head.contentType,
            "cache-control": "private, max-age=3600",
            "accept-ranges": "bytes",
            "content-range": `bytes ${inicio}-${fim}/${total}`,
            "content-length": String(fim - inicio + 1),
          },
        });
      }
      return new Response(arquivo, { headers: { "content-type": head.contentType, "cache-control": "private, max-age=3600", "accept-ranges": "bytes" } });
    }
    let path = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
    if (path.includes("..")) return new Response("not found", { status: 404 });
    const file = Bun.file(CLIENT_DIR + path);
    if (await file.exists()) {
      const ext = path.slice(path.lastIndexOf("."));
      const headers: Record<string,string> = { "content-type": MIME[ext] || "application/octet-stream" };
      // Overlays e index mudam a cada rodada: nunca servir versão velha do cache.
      // Assets com hash no nome podem cachear forte.
      headers["cache-control"] = path.startsWith("/assets/")
        ? "public, max-age=31536000, immutable"
        : "no-cache";
      // Texto (JS/CSS/HTML) vai gzipado: o dicionário de idiomas encolhe ~3x.
      if ([".js", ".css", ".html"].includes(ext)
          && (req.headers.get("accept-encoding") || "").includes("gzip")) {
        const gz = Bun.gzipSync(new Uint8Array(await file.arrayBuffer()));
        headers["content-encoding"] = "gzip";
        headers["vary"] = "accept-encoding";
        return new Response(gz, { headers });
      }
      return new Response(file, { headers });
    }
    return new Response("not found", { status: 404 });
  },
});
console.log(`Leitor e Conversor PDF standalone on http://localhost:${server.port} (db: ${DB_PATH})`);
console.log(`Actions: ${Object.keys(Actions).join(", ")}`);

// Rodada 2 do Leitor e Conversor PDF — endpoints /r2/* do standalone.
// Ideias 9–15 (marcar, sumário, assinar, OCR, proteger/comprimir, backup extra).
// Não mexe nas ações da rodada 1 (vendor/actions.js). Original sempre preservado:
// toda operação que gera PDF cria um arquivo novo na biblioteca.
import * as mupdf from "mupdf";
import { mkdirSync, existsSync, copyFileSync } from "node:fs";

type Deps = {
  client: any;
  blobs: any;
  root: string;
};

const MAX_BYTES = 25 * 1024 * 1024;

function b64ToBytes(s: string): Uint8Array {
  return new Uint8Array(Buffer.from(s, "base64"));
}
function hexRgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ""));
  if (!m) return [1, 0.85, 0];
  const n = parseInt(m[1], 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
function escText(t: string): string {
  return String(t).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "?");
}

// Acrescenta um fluxo de desenho no fim da página (por cima do conteúdo),
// sem alterar o conteúdo original. resourcesExtra: {XObject:{Nome:ref}, Font:{...}, ExtGState:{...}}
function appendPageContent(doc: any, pageIndex: number, ops: string, resourcesExtra: any = {}) {
  const pageObj = doc.findPage(pageIndex);
  let resources = pageObj.get("Resources");
  if (!resources || resources.isNull()) {
    resources = doc.newDictionary();
    pageObj.put("Resources", resources);
  } else {
    resources = resources.resolve();
  }
  for (const [kind, entries] of Object.entries<any>(resourcesExtra)) {
    let dict = resources.get(kind);
    if (!dict || dict.isNull()) {
      dict = doc.newDictionary();
      resources.put(kind, dict);
    } else dict = dict.resolve();
    for (const [name, ref] of Object.entries(entries as any)) dict.put(name, ref);
  }
  const stream = doc.addStream(ops, {});
  const contents = pageObj.get("Contents");
  if (!contents || contents.isNull()) {
    pageObj.put("Contents", stream);
  } else if (contents.isArray()) {
    contents.push(stream);
  } else {
    const arr = doc.newArray();
    arr.push(contents);
    arr.push(stream);
    pageObj.put("Contents", arr);
  }
}

function pageSize(doc: any, pageIndex: number): [number, number] {
  const page = doc.loadPage(pageIndex);
  const b = page.getBounds(); // [x0,y0,x1,y1]
  page.destroy?.();
  return [b[2] - b[0], b[3] - b[1]];
}

// Desenha marcações normalizadas (0..1, origem no topo-esquerda) numa página.
function annotationOps(items: any[], W: number, H: number): string {
  let ops = "";
  for (const it of items || []) {
    const [r, g, b] = hexRgb(it.color);
    const pts = (it.points || []).map((p: any) => [p[0] * W, H - p[1] * H]);
    if (it.kind === "highlight" && pts.length >= 2) {
      const xs = pts.map((p: any) => p[0]), ys = pts.map((p: any) => p[1]);
      const x = Math.min(...xs), y = Math.min(...ys);
      const w = Math.max(...xs) - x, h = Math.max(14, Math.max(...ys) - y);
      ops += `q /GSa gs ${r} ${g} ${b} rg ${x.toFixed(1)} ${(y - h / 2).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re f Q\n`;
    } else if (it.kind === "underline" && pts.length >= 2) {
      const xs = pts.map((p: any) => p[0]);
      const y = pts[pts.length - 1][1] - 4;
      ops += `q ${r} ${g} ${b} RG 2 w ${Math.min(...xs).toFixed(1)} ${y.toFixed(1)} m ${Math.max(...xs).toFixed(1)} ${y.toFixed(1)} l S Q\n`;
    } else if (pts.length >= 2) {
      ops += `q ${r} ${g} ${b} RG ${(it.width || 3)} w 1 J 1 j ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)} m `;
      for (const p of pts.slice(1)) ops += `${p[0].toFixed(1)} ${p[1].toFixed(1)} l `;
      ops += "S Q\n";
    }
  }
  return ops;
}

export async function initRodada2(deps: Deps) {
  const { client, blobs, root } = deps;
  await client.executeMultiple(`
CREATE TABLE IF NOT EXISTS r2_annotations (
  file_id INTEGER NOT NULL, page INTEGER NOT NULL, items TEXT NOT NULL DEFAULT '[]',
  updated_at INTEGER NOT NULL, PRIMARY KEY (file_id, page)
);
CREATE TABLE IF NOT EXISTS r2_kv (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS r2_ocr (
  file_id INTEGER NOT NULL, page INTEGER NOT NULL, text TEXT NOT NULL,
  created_at INTEGER NOT NULL, PRIMARY KEY (file_id, page)
);`);

  async function storePdf(name: string, bytes: Uint8Array) {
    if (bytes.byteLength > MAX_BYTES) throw new Error("Arquivo muito grande (limite 25 MB).");
    const key = `files/${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    await blobs.put(key, bytes, { contentType: "application/pdf" });
    let pageCount: number | null = null;
    try {
      const d = new mupdf.PDFDocument(bytes);
      if (!d.needsPassword()) pageCount = d.countPages();
      d.destroy();
    } catch { pageCount = null; }
    const now = Date.now();
    const res = await client.execute({
      sql: "INSERT INTO files (name,mime,size,blob_key,page_count,favorite,folder,last_opened_at,last_page,deleted_at,created_at) VALUES (?,?,?,?,?,0,NULL,NULL,1,NULL,?)",
      args: [name, "application/pdf", bytes.byteLength, key, pageCount, now],
    });
    return { id: Number(res.lastInsertRowid), name, size: bytes.byteLength, pageCount, url: await blobs.getUrl(key) };
  }

  // OCR: worker único preguiçoso, idiomas locais (por+eng), sem chave paga.
  let ocrWorker: any = null;
  let ocrQueue: Promise<any> = Promise.resolve();
  async function getOcrWorker() {
    if (ocrWorker) return ocrWorker;
    const langDir = root + "data/ocr-lang";
    mkdirSync(langDir, { recursive: true });
    for (const lang of ["por", "eng"]) {
      const dst = `${langDir}/${lang}.traineddata.gz`;
      if (!existsSync(dst)) {
        const src = `${root}node_modules/@tesseract.js-data/${lang}/4.0.0/${lang}.traineddata.gz`;
        copyFileSync(src, dst);
      }
    }
    const Tesseract = (await import("tesseract.js")).default as any;
    ocrWorker = await Tesseract.createWorker(["por", "eng"], 1, {
      langPath: langDir, gzip: true, cacheMethod: "none",
    });
    return ocrWorker;
  }
  function ocrRecognize(png: Uint8Array): Promise<string> {
    const run = async () => {
      const worker = await getOcrWorker();
      const { data } = await worker.recognize(Buffer.from(png));
      return String(data.text || "").trim();
    };
    const p = ocrQueue.then(run, run);
    ocrQueue = p.catch(() => {});
    return p;
  }

  function openPdf(bytes: Uint8Array, password?: string) {
    let doc: any;
    try {
      doc = new mupdf.PDFDocument(bytes);
      // Força a leitura da estrutura: PDF inválido só falha aqui, não no construtor.
      doc.countPages();
    } catch {
      try { doc?.destroy(); } catch {}
      throw new Error("Não consegui abrir esse PDF. Ele pode estar corrompido ou com senha.");
    }
    if (doc.needsPassword()) {
      if (!password) {
        doc.destroy();
        const err: any = new Error("Esse PDF tem senha. Use Proteger pra gerar uma cópia sem senha (com a senha que você sabe).");
        err.code = "SENHA_NECESSARIA";
        throw err;
      }
      if (!doc.authenticatePassword(password)) { doc.destroy(); throw new Error("Senha incorreta."); }
    }
    return doc;
  }

  async function handle(req: Request, url: URL): Promise<Response | null> {
    if (!url.pathname.startsWith("/r2/")) return null;
    const json = (data: any, status = 200) => Response.json(data, { status });
    try {
      const body: any = req.method === "POST" ? await req.json().catch(() => ({})) : {};
      switch (url.pathname) {
        case "/r2/state": {
          const fileId = Number(url.searchParams.get("fileId") || 0);
          const ann = fileId ? await client.execute({ sql: "SELECT page, items FROM r2_annotations WHERE file_id=?", args: [fileId] }) : { rows: [] };
          const ocr = fileId ? await client.execute({ sql: "SELECT page, text FROM r2_ocr WHERE file_id=? ORDER BY page", args: [fileId] }) : { rows: [] };
          const kv = await client.execute("SELECT key, value FROM r2_kv");
          const kvObj: any = {};
          for (const r of kv.rows) { try { kvObj[String(r.key)] = JSON.parse(String(r.value)); } catch { kvObj[String(r.key)] = String(r.value); } }
          return json({
            annotations: ann.rows.map((r: any) => {
              let items: any = [];
              try { items = JSON.parse(String(r.items)); } catch {}
              return { page: Number(r.page), items: Array.isArray(items) ? items : [] };
            }),
            ocr: ocr.rows.map((r: any) => ({ page: Number(r.page), text: String(r.text) })),
            kv: kvObj,
          });
        }
        case "/r2/annotations": {
          const { fileId, page, items } = body;
          if (!Number.isFinite(Number(fileId)) || !Number.isFinite(Number(page)) || !Array.isArray(items))
            throw new Error("Marcações inválidas.");
          await client.execute({
            sql: "INSERT INTO r2_annotations (file_id,page,items,updated_at) VALUES (?,?,?,?) ON CONFLICT(file_id,page) DO UPDATE SET items=excluded.items, updated_at=excluded.updated_at",
            args: [Number(fileId), Number(page), JSON.stringify(items), Date.now()],
          });
          return json({ ok: true });
        }
        case "/r2/kv": {
          if (!body.key || typeof body.key !== "string") throw new Error("Ajuste inválido.");
          if (body.value === null || body.value === undefined) {
            await client.execute({ sql: "DELETE FROM r2_kv WHERE key=?", args: [String(body.key)] });
          } else {
            await client.execute({
              sql: "INSERT INTO r2_kv (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
              args: [String(body.key), JSON.stringify(body.value)],
            });
          }
          return json({ ok: true });
        }
        case "/r2/outline": {
          const doc = openPdf(b64ToBytes(body.dataBase64), body.password);
          try {
            const raw = doc.loadOutline();
            const flat: any[] = [];
            const walk = (items: any[] | undefined, depth: number) => {
              for (const it of items || []) {
                flat.push({ title: it.title || "(sem título)", page: typeof it.page === "number" ? it.page + 1 : null, depth });
                if (it.down) walk(it.down, depth + 1);
              }
            };
            walk(raw || [], 0);
            return json({ outline: flat, totalPages: doc.countPages() });
          } finally { doc.destroy(); }
        }
        case "/r2/protect": {
          const pw = String(body.password || "");
          if (pw.length < 4) throw new Error("Senha muito curta (mínimo 4 caracteres).");
          if (pw.includes('"')) throw new Error("A senha não pode ter aspas duplas.");
          if (/[,=]/.test(pw)) throw new Error("A senha não pode ter vírgula nem sinal de igual.");
          const doc = openPdf(b64ToBytes(body.dataBase64), body.currentPassword);
          try {
            // Sem aspas em volta: no servidor o parser do mupdf guarda as aspas
            // como parte da senha, e vírgula/igual cortam a senha (rejeitados acima).
            // A conferência abaixo garante que a cópia abre com a senha digitada.
            const opts = 'encrypt=aes-256,user-password=' + pw + ',owner-password=' + pw + ',garbage=4,compress=yes';
            const out = doc.saveToBuffer(opts).asUint8Array();
            // Confere que a cópia abre com a senha digitada antes de guardar.
            const check = new mupdf.PDFDocument(out);
            const abre = !check.needsPassword() || !!check.authenticatePassword(pw);
            check.destroy();
            if (!abre) throw new Error("Não consegui proteger com essa senha. Tenta outra.");
            const file = await storePdf(String(body.name || "protegido.pdf"), out);
            return json({ file });
          } finally { doc.destroy(); }
        }
        case "/r2/unprotect": {
          const bytes = b64ToBytes(body.dataBase64);
          let doc: any;
          try { doc = new mupdf.PDFDocument(bytes); doc.countPages(); }
          catch { try { doc?.destroy(); } catch {} throw new Error("Não consegui abrir esse PDF. Ele pode estar corrompido ou com senha."); }
          try {
            if (!doc.needsPassword()) throw new Error("Esse PDF não tem senha.");
            if (!body.password || !doc.authenticatePassword(String(body.password)))
              throw new Error("Senha incorreta. Só removo com a senha certa, que você sabe.");
            const out = doc.saveToBuffer("decrypt=yes,garbage=4,compress=yes").asUint8Array();
            const file = await storePdf(String(body.name || "sem-senha.pdf"), out);
            return json({ file });
          } finally { doc.destroy(); }
        }
        case "/r2/compress": {
          const bytes = b64ToBytes(body.dataBase64);
          const doc = openPdf(bytes, body.password);
          try {
            const out = doc.saveToBuffer("garbage=4,compress=yes,compress-images=yes,compress-fonts=yes,linearize=no").asUint8Array();
            const file = await storePdf(String(body.name || "comprimido.pdf"), out);
            return json({ file, before: bytes.byteLength, after: out.byteLength });
          } finally { doc.destroy(); }
        }
        case "/r2/stamp": {
          // Assinatura (PNG) + caixinhas de texto numa página -> PDF novo assinado.
          const doc = openPdf(b64ToBytes(body.dataBase64), body.password);
          try {
            const pageIndex = Math.max(0, Number(body.page || 1) - 1);
            if (pageIndex >= doc.countPages())
              throw new Error("Essa página não existe nesse PDF (ele tem " + doc.countPages() + ").");
            const [W, H] = pageSize(doc, pageIndex);
            let ops = "";
            const resources: any = {};
            if (body.signaturePngBase64) {
              const img = new mupdf.Image(b64ToBytes(body.signaturePngBase64));
              const ref = doc.addImage(img);
              resources.XObject = { AssinaturaR2: ref };
              const s = body.signature || { x: 0.55, y: 0.8, w: 0.35, h: 0.1 };
              const x = s.x * W, w = s.w * W, h = s.h * H, y = H - (s.y + s.h) * H;
              ops += `q ${w.toFixed(1)} 0 0 ${h.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)} cm /AssinaturaR2 Do Q\n`;
            }
            const texts = body.texts || [];
            if (texts.length) {
              const fontRef = doc.addSimpleFont(new mupdf.Font("Helvetica"));
              resources.Font = { FonteR2: fontRef };
              for (const t of texts) {
                const size = Number(t.size || 14);
                ops += `BT /FonteR2 ${size} Tf 0 0 0 rg ${(t.x * W).toFixed(1)} ${(H - t.y * H).toFixed(1)} Td (${escText(t.text)}) Tj ET\n`;
              }
            }
            if (!ops) throw new Error("Nada pra carimbar: desenhe a assinatura ou escreva um texto.");
            appendPageContent(doc, pageIndex, ops, resources);
            const out = doc.saveToBuffer("garbage=4,compress=yes").asUint8Array();
            const file = await storePdf(String(body.name || "assinado.pdf"), out);
            return json({ file });
          } finally { doc.destroy(); }
        }
        case "/r2/flatten": {
          // Cópia achatada com as marcações desenhadas no PDF.
          const doc = openPdf(b64ToBytes(body.dataBase64), body.password);
          try {
            const gs = doc.newDictionary();
            gs.put("Type", doc.newName("ExtGState"));
            gs.put("ca", 0.35); gs.put("CA", 0.35);
            const gsRef = doc.addObject(gs);
            for (const entry of body.pages || []) {
              const idx = Math.max(0, Number(entry.page) - 1);
              if (idx >= doc.countPages()) continue;
              const [W, H] = pageSize(doc, idx);
              const ops = annotationOps(entry.items || [], W, H);
              if (ops) appendPageContent(doc, idx, ops, { ExtGState: { GSa: gsRef } });
            }
            const out = doc.saveToBuffer("garbage=4,compress=yes").asUint8Array();
            const file = await storePdf(String(body.name || "marcado.pdf"), out);
            return json({ file });
          } finally { doc.destroy(); }
        }
        case "/r2/ocr": {
          const fileId = Number(body.fileId || 0), page = Number(body.page || 1);
          if (fileId && !body.force) {
            const hit = await client.execute({ sql: "SELECT text FROM r2_ocr WHERE file_id=? AND page=?", args: [fileId, page] });
            if (hit.rows.length) return json({ text: String(hit.rows[0].text), cached: true, page });
          }
          const t0 = Date.now();
          let png: Uint8Array;
          if (body.imageBase64) {
            png = b64ToBytes(body.imageBase64);
          } else {
            const doc = openPdf(b64ToBytes(body.dataBase64), body.password);
            try {
              if (page < 1 || page > doc.countPages())
                throw new Error("Essa página não existe nesse PDF (ele tem " + doc.countPages() + ").");
              const p = doc.loadPage(Math.max(0, page - 1));
              const pix = p.toPixmap(mupdf.Matrix.scale(2.5, 2.5), mupdf.ColorSpace.DeviceRGB, false);
              png = pix.asPNG();
              p.destroy?.();
            } finally { doc.destroy(); }
          }
          const text = await ocrRecognize(png);
          if (fileId) {
            await client.execute({
              sql: "INSERT INTO r2_ocr (file_id,page,text,created_at) VALUES (?,?,?,?) ON CONFLICT(file_id,page) DO UPDATE SET text=excluded.text, created_at=excluded.created_at",
              args: [fileId, page, text, Date.now()],
            });
          }
          return json({ text, cached: false, page, ms: Date.now() - t0 });
        }
        case "/r2/backup": {
          const ann = await client.execute("SELECT file_id,page,items FROM r2_annotations");
          const ocr = await client.execute("SELECT file_id,page,text FROM r2_ocr");
          const kv = await client.execute("SELECT key,value FROM r2_kv");
          // Nome de cada arquivo junto: se a biblioteca for restaurada do zero,
          // os ids mudam e o import casa marcações/OCR pelo nome.
          const ids = new Set<number>();
          for (const r of [...ann.rows, ...ocr.rows]) ids.add(Number(r.file_id));
          const files: any[] = [];
          for (const id of ids) {
            const f = await client.execute({ sql: "SELECT id,name FROM files WHERE id=?", args: [id] });
            if (f.rows.length) files.push({ id, name: String(f.rows[0].name) });
          }
          const parse = (v: any, fallback: any) => { try { return JSON.parse(String(v)); } catch { return fallback; } };
          return json({
            rodada2: 1,
            files,
            annotations: ann.rows.map((r: any) => ({ fileId: Number(r.file_id), page: Number(r.page), items: parse(r.items, []) })),
            ocr: ocr.rows.map((r: any) => ({ fileId: Number(r.file_id), page: Number(r.page), text: String(r.text) })),
            kv: kv.rows.map((r: any) => ({ key: String(r.key), value: parse(r.value, null) })).filter((e: any) => e.value !== null),
          });
        }
        case "/r2/backup-import": {
          const data = body.data || {};
          if (!Array.isArray(data.annotations) && !Array.isArray(data.ocr) && !Array.isArray(data.kv))
            return json({ ok: true, imported: 0, skipped: 0, semExtras: true });
          // Mapa id antigo -> id atual: pelo nome (biblioteca restaurada) ou
          // pelo próprio id se o arquivo ainda existe aqui.
          const atuais = await client.execute("SELECT id,name FROM files");
          const porNome = new Map<string, number>();
          const existentes = new Set<number>();
          for (const r of atuais.rows) {
            existentes.add(Number(r.id));
            if (!porNome.has(String(r.name))) porNome.set(String(r.name), Number(r.id));
          }
          const nomeAntigo = new Map<number, string>();
          for (const f of data.files || []) if (f && f.name) nomeAntigo.set(Number(f.id), String(f.name));
          const mapa = (oldId: any): number | null => {
            const id = Number(oldId);
            const nome = nomeAntigo.get(id);
            if (nome && porNome.has(nome)) return porNome.get(nome)!;
            if (existentes.has(id)) return id;
            return null;
          };
          let n = 0, skipped = 0;
          for (const a of data.annotations || []) {
            const fileId = a && mapa(a.fileId);
            if (!fileId || !Number.isFinite(Number(a.page)) || !Array.isArray(a.items)) { skipped++; continue; }
            await client.execute({
              sql: "INSERT INTO r2_annotations (file_id,page,items,updated_at) VALUES (?,?,?,?) ON CONFLICT(file_id,page) DO UPDATE SET items=excluded.items",
              args: [fileId, Number(a.page), JSON.stringify(a.items), Date.now()],
            }); n++;
          }
          for (const o of data.ocr || []) {
            const fileId = o && mapa(o.fileId);
            if (!fileId || !Number.isFinite(Number(o.page))) { skipped++; continue; }
            await client.execute({
              sql: "INSERT INTO r2_ocr (file_id,page,text,created_at) VALUES (?,?,?,?) ON CONFLICT(file_id,page) DO UPDATE SET text=excluded.text",
              args: [fileId, Number(o.page), String(o.text || ""), Date.now()],
            }); n++;
          }
          for (const e of data.kv || []) {
            if (!e || typeof e.key !== "string" || !e.key) { skipped++; continue; }
            await client.execute({
              sql: "INSERT INTO r2_kv (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
              args: [e.key, JSON.stringify(e.value)],
            }); n++;
          }
          return json({ ok: true, imported: n, skipped });
        }
        case "/r2/split": {
          // Rodada 3: dividir em partes (intervalos, blocos ou página a página).
          // Cada parte vira um PDF novo na biblioteca; o original não muda.
          const doc = openPdf(b64ToBytes(body.dataBase64), body.password);
          try {
            const total = doc.countPages();
            let ranges: [number, number][] = [];
            if (body.mode === "pagina") {
              for (let p = 1; p <= total; p++) ranges.push([p, p]);
            } else if (body.mode === "blocos") {
              const n = Math.max(1, Math.min(total, Number(body.blockSize || 10)));
              for (let p = 1; p <= total; p += n) ranges.push([p, Math.min(total, p + n - 1)]);
            } else {
              ranges = (body.ranges || []).map((r: any) => [Number(r[0]), Number(r[1])]);
            }
            ranges = ranges.filter(([a, b]) => a >= 1 && b >= a && a <= total)
              .map(([a, b]) => [a, Math.min(b, total)] as [number, number]);
            if (!ranges.length) throw new Error("Nenhum intervalo válido. Confira as páginas (o documento tem " + total + ").");
            if (ranges.length > 100) throw new Error("Muitas partes de uma vez (máximo 100). Divida em etapas.");
            const base = String(body.baseName || "documento").replace(/\.pdf$/i, "");
            const files = [];
            for (let i = 0; i < ranges.length; i++) {
              const [a, b] = ranges[i];
              const out = new mupdf.PDFDocument();
              try {
                for (let p = a; p <= b; p++) out.graftPage(-1, doc, p - 1);
                const bytes = out.saveToBuffer("garbage=4,compress=yes").asUint8Array();
                const label = a === b ? `p${a}` : `p${a}-${b}`;
                files.push(await storePdf(`${base}-parte${i + 1}-${label}.pdf`, bytes));
              } finally { out.destroy(); }
            }
            return json({ files, totalPages: total });
          } finally { doc.destroy(); }
        }
        default:
          return json({ error: "rota r2 desconhecida" }, 404);
      }
    } catch (err: any) {
      const msg = err?.message || "Não consegui. Tenta de novo.";
      console.error("[r2]", url.pathname, msg);
      return json({ error: msg }, err?.code === "SENHA_NECESSARIA" ? 401 : 400);
    }
  }
  // v1.9: o OCR local também serve a ação ocrPage do app novo
  // (ctx.inference do standalone), além dos endpoints /r2 antigos.
  return { handle, ocrRecognize };
}

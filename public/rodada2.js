/* Rodada 2 — Leitor e Conversor PDF (ideias 9–16).
   Camada de extras sobre o app da rodada 1, sem mudar a tela principal:
   um botão flutuante abre a folha com Marcar, Sumário, Assinar, OCR,
   Texto, Página, Proteger e Importar. */
(function () {
  "use strict";
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var fmtSize = function (n) { if (!n && n !== 0) return "?"; if (n < 1024) return n + " B"; if (n < 1048576) return (n / 1024).toFixed(0) + " KB"; return (n / 1048576).toFixed(1) + " MB"; };

  var state = {
    files: [], file: null, page: 1, totalPages: 1, tab: "marcar",
    bytesB64: null, bytesFor: null, pageImg: null, pageImg2: null,
    annotations: {}, tool: "highlight", color: "#ffd400", drawing: null,
    signature: null, stamp: { x: 0.52, y: 0.76, w: 0.4, h: 0.13 }, stampTexts: [],
    ocr: {}, settings: { double: false, crop: false, brightness: 100, applyBrightness: false, dark: false },
    outline: null, thumbs: {}, ocrAbort: false, busy: false,
    splitMode: "intervalos", resumoText: "",
    compare: { a: null, b: null },
  };

  function toast(msg) {
    var t = $("#r2-toast"); if (!t) return;
    t.textContent = msg; t.style.display = "block";
    clearTimeout(t._h); t._h = setTimeout(function () { t.style.display = "none"; }, 3600);
  }
  function status(msg) { var el = $("#r2-status"); if (el) el.textContent = msg || ""; }

  async function api(action, args) {
    var r = await fetch("/actions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: action, args: args || {} }) });
    var j = await r.json().catch(function () { return {}; });
    if (j.error) throw new Error(j.error);
    return j.data;
  }
  async function r2(path, body) {
    var r = await fetch(path, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : undefined);
    var j = await r.json().catch(function () { return {}; });
    if (j.error) throw new Error(j.error);
    return j;
  }
  function bufToB64(buf) {
    var bytes = new Uint8Array(buf), out = "", CH = 32768;
    for (var i = 0; i < bytes.length; i += CH) out += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    return btoa(out);
  }
  async function fileBytes() {
    if (!state.file) throw new Error("Escolha um documento primeiro.");
    if (state.bytesFor === state.file.id && state.bytesB64) return state.bytesB64;
    var r = await fetch(state.file.url);
    if (!r.ok) throw new Error("Não consegui baixar o arquivo da biblioteca.");
    state.bytesB64 = bufToB64(await r.arrayBuffer());
    state.bytesFor = state.file.id;
    return state.bytesB64;
  }
  function baseName() { return (state.file ? state.file.name : "documento.pdf").replace(/\.pdf$/i, ""); }

  async function loadFiles(keepId) {
    var data = await api("listFiles", {});
    state.files = (data.files || []).filter(function (f) { return f.mime === "application/pdf"; });
    var sel = $("#r2-doc");
    if (sel) {
      sel.innerHTML = state.files.length
        ? state.files.map(function (f) { return '<option value="' + f.id + '">' + esc(f.name) + "</option>"; }).join("")
        : '<option value="">Nenhum PDF na biblioteca</option>';
    }
    var target = state.files.find(function (f) { return f.id === keepId; })
      || state.files.slice().sort(function (a, b) { return String(b.lastOpenedAt || "").localeCompare(String(a.lastOpenedAt || "")); })[0]
      || state.files[0] || null;
    if (target) await selectFile(target.id, true);
    else { state.file = null; render(); }
  }

  async function selectFile(id, silent) {
    var f = state.files.find(function (x) { return x.id === Number(id); });
    if (!f) return;
    state.file = f; state.page = Math.min(Math.max(1, f.lastPage || 1), f.pageCount || 1);
    state.totalPages = f.pageCount || 1;
    state.bytesB64 = null; state.bytesFor = null; state.outline = null; state.thumbs = {};
    state.annotations = {}; state.ocr = {};
    var sel = $("#r2-doc"); if (sel) sel.value = String(f.id);
    try {
      var st = await r2("/r2/state?fileId=" + f.id);
      (st.annotations || []).forEach(function (a) { state.annotations[a.page] = a.items; });
      (st.ocr || []).forEach(function (o) { state.ocr[o.page] = o.text; });
      if (st.kv) {
        if (st.kv.signature) state.signature = st.kv.signature.png || null;
        if (st.kv.settings) state.settings = Object.assign(state.settings, st.kv.settings);
      }
    } catch (e) { /* extras offline: segue sem estado salvo */ }
    await loadPageImage();
    render();
    if (!silent) status("");
  }

  async function loadPageImage() {
    state.pageImg = null; state.pageImg2 = null;
    if (!state.file) return;
    try {
      var b64 = await fileBytes();
      var pages = [state.page];
      if (state.settings.double && state.page < state.totalPages) pages.push(state.page + 1);
      var data = await api("renderPages", { id: state.file.id, pages: pages, scale: 2, dataBase64: b64 });
      if (data.totalPages) state.totalPages = data.totalPages;
      (data.pages || []).forEach(function (p) {
        if (p.page === state.page) state.pageImg = p.url;
        if (p.page === state.page + 1) state.pageImg2 = p.url;
      });
    } catch (e) {
      state.pageImg = null;
      status(/senha/i.test(e.message) ? "Esse PDF tem senha. Use Proteger pra gerar uma cópia sem senha (com a senha que você sabe)." : e.message);
    }
    var lbl = $("#r2-pagelbl");
    if (lbl) lbl.textContent = state.page + " / " + state.totalPages;
  }

  async function gotoPage(p) {
    state.page = Math.min(Math.max(1, p), state.totalPages || 1);
    await loadPageImage(); render();
  }
  function saveSettings() {
    r2("/r2/kv", { key: "settings", value: state.settings }).catch(function () {});
    applyBrightnessToReader();
  }
  // Rodada 3: página escura pra ler de noite. Inverte o fundo e gira a cor
  // de volta (hue-rotate), então foto e cor não viram negativo.
  function pageFilter() {
    var parts = [];
    if (state.settings.dark) parts.push("invert(1) hue-rotate(180deg)");
    parts.push("brightness(" + state.settings.brightness + "%)");
    return parts.join(" ");
  }
  function applyBrightnessToReader() {
    var v = state.settings.applyBrightness ? state.settings.brightness : 100;
    var f = (state.settings.dark ? "invert(1) hue-rotate(180deg) " : "") +
      (v === 100 ? "" : "brightness(" + v + "%)");
    document.querySelectorAll("img").forEach(function (img) {
      if (img.closest("#r2-sheet")) return;
      if (img.style.filter !== f) img.style.filter = f;
    });
  }

  /* ---------- desenho / marcações (9) ---------- */
  function pageItems() { var it = state.annotations[state.page]; return Array.isArray(it) ? it : []; }
  async function saveAnnotations() {
    if (!state.file) return;
    await r2("/r2/annotations", { fileId: state.file.id, page: state.page, items: pageItems() });
  }
  function drawAnnotations() {
    var cv = $("#r2-draw"); if (!cv) return;
    var wrap = $("#r2-pagewrap");
    cv.width = wrap.clientWidth * 2; cv.height = wrap.clientHeight * 2;
    var ctx = cv.getContext("2d"); ctx.clearRect(0, 0, cv.width, cv.height);
    var items = pageItems().concat(state.drawing ? [state.drawing] : []);
    items.forEach(function (it) {
      var pts = it.points.map(function (p) { return [p[0] * cv.width, p[1] * cv.height]; });
      if (pts.length < 2) return;
      ctx.strokeStyle = it.color; ctx.fillStyle = it.color; ctx.lineCap = "round"; ctx.lineJoin = "round";
      if (it.kind === "highlight") {
        var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
        ctx.globalAlpha = 0.38;
        ctx.fillRect(Math.min.apply(null, xs), Math.min.apply(null, ys) - 14,
          Math.max.apply(null, xs) - Math.min.apply(null, xs), Math.max(28, Math.max.apply(null, ys) - Math.min.apply(null, ys)));
        ctx.globalAlpha = 1;
      } else if (it.kind === "underline") {
        ctx.lineWidth = 4; ctx.beginPath();
        ctx.moveTo(Math.min.apply(null, pts.map(function (p) { return p[0]; })), pts[pts.length - 1][1] + 8);
        ctx.lineTo(Math.max.apply(null, pts.map(function (p) { return p[0]; })), pts[pts.length - 1][1] + 8);
        ctx.stroke();
      } else {
        ctx.lineWidth = (it.width || 3) * 2; ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        pts.slice(1).forEach(function (p) { ctx.lineTo(p[0], p[1]); });
        ctx.stroke();
      }
    });
  }
  function bindDraw() {
    var cv = $("#r2-draw"); if (!cv) return;
    var pos = function (e) {
      var r = cv.getBoundingClientRect();
      return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)),
              Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))];
    };
    cv.addEventListener("pointerdown", function (e) {
      if (state.tab !== "marcar") return;
      cv.setPointerCapture(e.pointerId);
      state.drawing = { kind: state.tool, color: state.color, width: 3, points: [pos(e)] };
    });
    cv.addEventListener("pointermove", function (e) {
      if (!state.drawing) return;
      state.drawing.points.push(pos(e)); drawAnnotations();
    });
    var end = async function () {
      if (!state.drawing) return;
      var item = state.drawing; state.drawing = null;
      if (item.points.length >= 2) {
        if (!state.annotations[state.page]) state.annotations[state.page] = [];
        state.annotations[state.page].push(item);
        try { await saveAnnotations(); status("Marcação salva nesta página."); }
        catch (err) { status("Não salvou: " + err.message); }
      }
      drawAnnotations();
    };
    cv.addEventListener("pointerup", end);
    cv.addEventListener("pointercancel", end);
  }

  /* ---------- corte de margem (14) ---------- */
  function cropMargins(img) {
    if (!state.settings.crop || !img || img._cropped) return;
    img._cropped = true;
    var probe = new Image(); probe.crossOrigin = "anonymous";
    probe.onload = function () {
      try {
        var c = document.createElement("canvas");
        var scale = Math.min(1, 600 / probe.naturalWidth);
        c.width = probe.naturalWidth * scale; c.height = probe.naturalHeight * scale;
        var ctx = c.getContext("2d"); ctx.drawImage(probe, 0, 0, c.width, c.height);
        var d = ctx.getImageData(0, 0, c.width, c.height).data;
        var minX = c.width, minY = c.height, maxX = 0, maxY = 0;
        for (var y = 0; y < c.height; y += 2) for (var x = 0; x < c.width; x += 2) {
          var i = (y * c.width + x) * 4;
          if (d[i] < 245 || d[i + 1] < 245 || d[i + 2] < 245) {
            if (x < minX) minX = x; if (x > maxX) maxX = x;
            if (y < minY) minY = y; if (y > maxY) maxY = y;
          }
        }
        if (maxX <= minX || maxY <= minY) return;
        var pad = 8;
        minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
        maxX = Math.min(c.width, maxX + pad); maxY = Math.min(c.height, maxY + pad);
        var out = document.createElement("canvas");
        var k = 1 / scale;
        out.width = (maxX - minX) * k; out.height = (maxY - minY) * k;
        out.getContext("2d").drawImage(probe, minX * k, minY * k, out.width, out.height, 0, 0, out.width, out.height);
        img.src = out.toDataURL("image/jpeg", 0.92);
        setTimeout(drawAnnotations, 60);
      } catch (e) { /* mantém a página como está */ }
    };
    probe.src = img.src;
  }

  /* ---------- telas das abas ---------- */
  function pageWrapHTML(extra) {
    if (!state.file) return '<p class="r2-note">Nenhum PDF na biblioteca ainda. Importe em Importar ou pelo botão + da tela principal.</p>';
    if (!state.pageImg) return '<p class="r2-note">Não consegui mostrar esta página (pode ter senha ou estar corrompida).</p>';
    var bright = "filter:" + pageFilter();
    var imgs = state.settings.double && state.pageImg2
      ? '<div class="pages2"><img class="page" style="' + bright + '" src="' + state.pageImg + '" alt=""><img class="page" style="' + bright + '" src="' + state.pageImg2 + '" alt=""></div>'
      : '<img class="page" style="' + bright + '" src="' + state.pageImg + '" alt="">';
    return '<div id="r2-pagewrap" class="' + (state.settings.double ? "double" : "") + '">' + imgs +
      '<canvas id="r2-draw"></canvas>' + (extra || "") + "</div>";
  }

  function tabMarcar() {
    var colors = ["#ffd400", "#4ade80", "#38bdf8", "#f472b6", "#e11d48", "#111111"];
    return '<div class="r2-card"><h3>Grifar e desenhar — página ' + state.page + '</h3>' +
      '<div class="r2-row" role="group" aria-label="Ferramenta">' +
      [["highlight", "Marca-texto"], ["underline", "Sublinhado"], ["draw", "Desenho livre"]].map(function (t) {
        return '<button class="r2-chip' + (state.tool === t[0] ? " on" : "") + '" data-tool="' + t[0] + '">' + t[1] + "</button>";
      }).join("") + "</div>" +
      '<div class="r2-row" style="margin-top:10px">' + colors.map(function (c) {
        return '<button class="r2-swatch' + (state.color === c ? " on" : "") + '" data-color="' + c + '" style="background:' + c + '" aria-label="Cor ' + c + '"></button>';
      }).join("") + "</div>" +
      '<p class="r2-note">Arraste o dedo sobre a página. Fica salvo no app, por documento e página — o PDF original não muda.</p>' +
      pageWrapHTML() +
      '<div class="r2-row" style="margin-top:12px">' +
      '<button class="r2-btn ghost" id="r2-undo">Desfazer traço</button>' +
      '<button class="r2-btn ghost" id="r2-clearpage">Apagar marcações da página</button>' +
      '<button class="r2-btn" id="r2-flatten">Exportar cópia com marcações</button></div></div>';
  }

  function tabSumario() {
    var out = '<div class="r2-card"><h3>Sumário do PDF</h3><div id="r2-outline"><p class="r2-note">Lendo o índice…</p></div></div>';
    out += '<div class="r2-card"><h3>Miniaturas — toque pra ir à página</h3><div class="r2-thumbs" id="r2-thumbs"><p class="r2-note">Carregando…</p></div>' +
      '<div class="r2-row" style="margin-top:10px"><button class="r2-btn ghost" id="r2-morethumbs">Mostrar mais páginas</button></div></div>';
    return out;
  }
  async function loadOutline() {
    var el = $("#r2-outline"); if (!el || !state.file) return;
    try {
      if (!state.outline) state.outline = (await r2("/r2/outline", { dataBase64: await fileBytes() })).outline;
      if (!state.outline.length) {
        el.innerHTML = '<p class="r2-note">Este PDF não tem sumário embutido. Use as miniaturas abaixo pra navegar.</p>';
        return;
      }
      el.innerHTML = state.outline.map(function (it) {
        return '<button class="r2-outline-item" data-goto="' + (it.page || 1) + '" style="padding-left:' + (12 + it.depth * 18) + 'px">' +
          esc(it.title) + (it.page ? ' <span class="r2-note">· pág. ' + it.page + "</span>" : "") + "</button>";
      }).join("");
      el.querySelectorAll("[data-goto]").forEach(function (b) {
        b.onclick = function () { gotoPage(Number(b.dataset.goto)); toast("Página " + b.dataset.goto); };
      });
    } catch (e) { el.innerHTML = '<p class="r2-note">' + esc(e.message) + "</p>"; }
  }
  var thumbsShown = 0;
  async function loadThumbs(more) {
    var el = $("#r2-thumbs"); if (!el || !state.file) return;
    if (!more) thumbsShown = 0;
    var from = thumbsShown + 1, to = Math.min(state.totalPages, thumbsShown + 12);
    try {
      var pages = []; for (var p = from; p <= to; p++) if (!state.thumbs[p]) pages.push(p);
      for (var i = 0; i < pages.length; i += 8) {
        var data = await api("renderPages", { id: state.file.id, pages: pages.slice(i, i + 8), scale: 1, dataBase64: await fileBytes() });
        (data.pages || []).forEach(function (pg) { state.thumbs[pg.page] = pg.url; });
      }
      thumbsShown = to;
      var html = "";
      for (var q = 1; q <= thumbsShown; q++) {
        html += '<button class="r2-thumb' + (q === state.page ? " on" : "") + '" data-thumb="' + q + '">' +
          (state.thumbs[q] ? '<img src="' + state.thumbs[q] + '" alt="">' : "") + "<span>Página " + q + "</span></button>";
      }
      el.innerHTML = html || '<p class="r2-note">Sem páginas.</p>';
      el.querySelectorAll("[data-thumb]").forEach(function (b) {
        b.onclick = function () { gotoPage(Number(b.dataset.thumb)); };
      });
      var btn = $("#r2-morethumbs");
      if (btn) btn.style.display = thumbsShown >= state.totalPages ? "none" : "";
    } catch (e) { el.innerHTML = '<p class="r2-note">' + esc(e.message) + "</p>"; }
  }

  function tabAssinar() {
    var stamp = state.signature
      ? '<div id="r2-sigstamp" style="left:' + state.stamp.x * 100 + "%;top:" + state.stamp.y * 100 + "%;width:" + state.stamp.w * 100 + "%;height:" + state.stamp.h * 100 + '%"><img src="' + state.signature + '" alt=""><span class="grip">⤡</span></div>'
      : "";
    return '<div class="r2-card"><h3>Sua assinatura</h3>' +
      (state.signature
        ? '<div style="background:#fff;border:1px solid #ddd;border-radius:12px;padding:8px;text-align:center"><img src="' + state.signature + '" style="max-width:100%;max-height:110px" alt="Assinatura salva"></div>' +
          '<div class="r2-row" style="margin-top:10px"><button class="r2-btn ghost" id="r2-sigredo">Refazer</button><button class="r2-btn ghost" id="r2-sigdel">Apagar assinatura</button></div>'
        : '<canvas id="r2-sigpad"></canvas><div class="r2-row" style="margin-top:10px"><button class="r2-btn" id="r2-sigsave">Salvar assinatura</button><button class="r2-btn ghost" id="r2-sigclear">Limpar</button></div>') +
      '<p class="r2-note">A assinatura fica só na sua biblioteca, neste app. Nunca é enviada pra fora.</p></div>' +
      '<div class="r2-card"><h3>Carimbar na página ' + state.page + '</h3>' +
      '<p class="r2-note">Arraste a assinatura pra posição certa e puxe o canto pra redimensionar.</p>' +
      pageWrapHTML(stamp) +
      '<div style="margin-top:12px"><input type="text" id="r2-filltext" placeholder="Texto pra preencher (nome, data…)"></div>' +
      '<div class="r2-row" style="margin-top:10px"><button class="r2-btn ghost" id="r2-addtext">Adicionar texto na página</button>' +
      '<button class="r2-btn" id="r2-dosign">Gerar PDF assinado</button></div>' +
      '<div id="r2-textlist" class="r2-status">' + state.stampTexts.map(function (t, i) { return (i + 1) + ". " + esc(t.text); }).join("\n") + "</div></div>";
  }
  function bindSigPad() {
    var cv = $("#r2-sigpad"); if (!cv) return;
    cv.width = cv.clientWidth * 2; cv.height = 360;
    var ctx = cv.getContext("2d"); ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.strokeStyle = "#111";
    var drawing = false, last = null;
    var pos = function (e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * cv.width, (e.clientY - r.top) / r.height * cv.height]; };
    cv.addEventListener("pointerdown", function (e) { drawing = true; last = pos(e); cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", function (e) {
      if (!drawing) return; var p = pos(e);
      ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); last = p;
    });
    cv.addEventListener("pointerup", function () { drawing = false; });
    var clear = $("#r2-sigclear"); if (clear) clear.onclick = function () { ctx.clearRect(0, 0, cv.width, cv.height); };
    var save = $("#r2-sigsave");
    if (save) save.onclick = async function () {
      // recorta o desenho pro tamanho real da assinatura
      var d = ctx.getImageData(0, 0, cv.width, cv.height).data;
      var minX = cv.width, minY = cv.height, maxX = 0, maxY = 0, found = false;
      for (var y = 0; y < cv.height; y += 2) for (var x = 0; x < cv.width; x += 2) {
        if (d[(y * cv.width + x) * 4 + 3] > 10) { found = true; if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
      }
      if (!found) { status("Desenhe a assinatura primeiro."); return; }
      var pad = 16;
      minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
      maxX = Math.min(cv.width, maxX + pad); maxY = Math.min(cv.height, maxY + pad);
      var out = document.createElement("canvas"); out.width = maxX - minX; out.height = maxY - minY;
      out.getContext("2d").drawImage(cv, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
      state.signature = out.toDataURL("image/png");
      state.stamp.h = Math.min(0.3, state.stamp.w * (out.height / out.width) * 0.75);
      try { await r2("/r2/kv", { key: "signature", value: { png: state.signature } }); status("Assinatura salva."); }
      catch (e) { status("Não salvou: " + e.message); }
      render();
    };
  }
  function bindStamp() {
    var el = $("#r2-sigstamp"), wrap = $("#r2-pagewrap");
    if (!el || !wrap) return;
    var mode = null, start = null, orig = null;
    el.addEventListener("pointerdown", function (e) {
      mode = e.target.classList.contains("grip") ? "resize" : "move";
      start = [e.clientX, e.clientY]; orig = Object.assign({}, state.stamp);
      el.setPointerCapture(e.pointerId); e.preventDefault();
    });
    el.addEventListener("pointermove", function (e) {
      if (!mode) return;
      var r = wrap.getBoundingClientRect();
      var dx = (e.clientX - start[0]) / r.width, dy = (e.clientY - start[1]) / r.height;
      if (mode === "move") {
        state.stamp.x = Math.min(0.95, Math.max(0, orig.x + dx));
        state.stamp.y = Math.min(0.95, Math.max(0, orig.y + dy));
      } else {
        state.stamp.w = Math.min(0.9, Math.max(0.08, orig.w + dx));
        state.stamp.h = Math.min(0.6, Math.max(0.03, orig.h + dy));
      }
      el.style.left = state.stamp.x * 100 + "%"; el.style.top = state.stamp.y * 100 + "%";
      el.style.width = state.stamp.w * 100 + "%"; el.style.height = state.stamp.h * 100 + "%";
    });
    el.addEventListener("pointerup", function () { mode = null; });
  }

  function tabOcr() {
    var done = Object.keys(state.ocr).length;
    return '<div class="r2-card"><h3>Reconhecer texto (OCR) — português + inglês</h3>' +
      '<p class="r2-note">Pra foto e PDF escaneado sem texto. Leva alguns segundos por página e pode errar em foto torta ou borrada. O resultado fica salvo neste documento e passa a valer pra busca aqui, copiar e ouvir.</p>' +
      '<div class="r2-row"><button class="r2-btn" id="r2-ocrpage">OCR desta página (' + state.page + ')</button>' +
      '<button class="r2-btn ghost" id="r2-ocrall">OCR do documento todo</button>' +
      '<button class="r2-btn ghost" id="r2-ocrcancel" style="display:none">Cancelar</button></div>' +
      '<div class="r2-progress" id="r2-ocrprog" style="display:none"><i></i></div>' +
      '<p class="r2-note">' + done + " página(s) já reconhecida(s) neste documento.</p>" +
      '<div class="r2-row"><input type="text" id="r2-ocrsearch" placeholder="Buscar no texto reconhecido" style="flex:1;width:auto">' +
      '<button class="r2-btn ghost" id="r2-ocrfind">Buscar</button></div>' +
      '<div id="r2-ocrresults" class="r2-status"></div>' +
      '<textarea id="r2-ocrtext" placeholder="O texto reconhecido aparece aqui">' + esc(state.ocr[state.page] || "") + "</textarea>" +
      '<div class="r2-row" style="margin-top:10px"><button class="r2-btn ghost" id="r2-ocrcopy">Copiar texto</button>' +
      '<button class="r2-btn ghost" id="r2-ocrspeak">Ouvir</button></div></div>' +
      '<div class="r2-card"><h3>OCR de uma foto</h3>' +
      '<input type="file" id="r2-ocrphoto" accept="image/*" style="display:none">' +
      '<button class="r2-btn" id="r2-ocrphotobtn">Escolher foto</button></div>';
  }
  async function runOcr(pages) {
    if (!state.file || state.busy) return;
    state.busy = true; state.ocrAbort = false;
    var prog = $("#r2-ocrprog"), bar = prog ? prog.querySelector("i") : null;
    var cancel = $("#r2-ocrcancel");
    if (prog) prog.style.display = ""; if (cancel) cancel.style.display = "";
    try {
      var b64 = await fileBytes();
      for (var i = 0; i < pages.length; i++) {
        if (state.ocrAbort) { status("OCR cancelado. O que já foi reconhecido ficou salvo."); break; }
        status("Reconhecendo página " + pages[i] + " de " + state.totalPages + "… (" + (i + 1) + "/" + pages.length + ")");
        var res = await r2("/r2/ocr", { fileId: state.file.id, page: pages[i], dataBase64: b64 });
        state.ocr[pages[i]] = res.text;
        if (bar) bar.style.width = Math.round((i + 1) / pages.length * 100) + "%";
        var ta = $("#r2-ocrtext");
        if (ta && pages[i] === state.page) ta.value = res.text;
      }
      if (!state.ocrAbort) status("Pronto. Texto reconhecido e salvo neste documento.");
    } catch (e) { status("OCR falhou: " + e.message); }
    state.busy = false;
    if (cancel) cancel.style.display = "none";
    render();
  }

  function tabTexto() {
    return '<div class="r2-card"><h3>Texto da página ' + state.page + '</h3>' +
      '<p class="r2-note">Selecione uma palavra ou trecho no texto abaixo pra copiar, ver o significado ou traduzir.</p>' +
      '<textarea id="r2-seltext" placeholder="Carregando texto da página…"></textarea>' +
      '<div class="r2-row" style="margin-top:10px">' +
      '<button class="r2-btn" id="r2-copy">Copiar seleção</button>' +
      '<button class="r2-btn ghost" id="r2-dict">Significado</button>' +
      '<button class="r2-btn ghost" id="r2-translate">Traduzir</button></div>' +
      '<p class="r2-note">Significado e tradução usam serviços gratuitos na internet: só o trecho selecionado é enviado, e só quando você toca nesses botões. Copiar funciona sem internet.</p>' +
      '<div id="r2-textresult" class="r2-status"></div></div>';
  }
  async function loadPageText() {
    var ta = $("#r2-seltext"); if (!ta || !state.file) return;
    try {
      var data = await api("extractText", { id: state.file.id, dataBase64: await fileBytes(), fromPage: state.page, maxPages: 1 });
      var text = (data.pages && data.pages[0] && data.pages[0].text) || "";
      if (!text.trim() && state.ocr[state.page]) text = state.ocr[state.page];
      ta.value = text.trim() ? text : "(Esta página não tem texto embutido. Use OCR pra reconhecer.)";
    } catch (e) { ta.value = state.ocr[state.page] || ("Não deu pra ler o texto: " + e.message); }
  }
  function selectedText() {
    var ta = $("#r2-seltext");
    if (!ta) return "";
    var s = ta.value.substring(ta.selectionStart, ta.selectionEnd).trim();
    return s || ta.value.trim().split(/\s+/).slice(0, 12).join(" ");
  }

  function tabPagina() {
    var s = state.settings;
    return '<div class="r2-card"><h3>Modos de página</h3>' +
      '<div class="r2-row">' +
      '<button class="r2-chip' + (s.double ? " on" : "") + '" id="r2-double">Página dupla (livro aberto)</button>' +
      '<button class="r2-chip' + (s.crop ? " on" : "") + '" id="r2-crop">Cortar margem branca</button>' +
      '<button class="r2-chip' + (s.dark ? " on" : "") + '" id="r2-dark">🌙 Página escura (noite)</button></div>' +
      '<p class="r2-note">Página dupla fica melhor com o celular deitado. O corte de margem tira o branco das bordas automaticamente. A página escura deixa o fundo preto e a letra branca pra ler de noite, sem transformar foto em negativo — vale também no leitor principal e fica salva.</p>' +
      pageWrapHTML() + "</div>" +
      '<div class="r2-card"><h3>Brilho do leitor</h3>' +
      '<div class="r2-row"><span>🌑</span><input type="range" class="r2-range" id="r2-bright" min="30" max="150" value="' + s.brightness + '"><span>☀️</span></div>' +
      '<div class="r2-row"><button class="r2-chip' + (s.applyBrightness ? " on" : "") + '" id="r2-brightapply">Aplicar também no leitor principal</button></div>' +
      '<p class="r2-note">Mexe só no brilho das páginas aqui no app, não no brilho do celular. Fica salvo.</p></div>';
  }

  function tabProteger() {
    return '<div class="r2-card"><h3>Colocar senha</h3>' +
      '<input type="password" id="r2-newpass" placeholder="Senha nova (mínimo 4 caracteres)">' +
      '<div class="r2-row" style="margin-top:10px"><button class="r2-btn" id="r2-protect">Gerar cópia com senha</button></div>' +
      '<p class="r2-note">Gera uma cópia protegida na biblioteca. O original fica como está. Guarde a senha: sem ela, nem o app abre a cópia.</p></div>' +
      '<div class="r2-card"><h3>Remover senha que você sabe</h3>' +
      '<input type="password" id="r2-oldpass" placeholder="Senha atual do PDF">' +
      '<div class="r2-row" style="margin-top:10px"><button class="r2-btn" id="r2-unprotect">Gerar cópia sem senha</button></div>' +
      '<p class="r2-note">Só remove com a senha certa. O app não tenta quebrar senha desconhecida.</p></div>' +
      '<div class="r2-card"><h3>Comprimir</h3>' +
      '<p class="r2-note">Tamanho atual: ' + (state.file ? fmtSize(state.file.size) : "?") + ". Gera uma cópia menor, mantendo a leitura. PDF já otimizado pode quase não diminuir.</p>" +
      '<button class="r2-btn" id="r2-compress">Comprimir e salvar cópia</button>' +
      '<div id="r2-compressresult" class="r2-status"></div></div>';
  }

  function tabBackup() {
    return '<div class="r2-card"><h3>Backup dos extras</h3>' +
      '<p class="r2-note">Exporta marcações, assinatura, OCR e ajustes num arquivo JSON. O backup da biblioteca (arquivos e marcadores) fica na tela principal, nos três pontinhos. Backup antigo, sem extras, importa lá.</p>' +
      '<div class="r2-row"><button class="r2-btn ghost" id="r2-backupexport">Exportar extras (JSON)</button>' +
      '<button class="r2-btn ghost" id="r2-backupimportbtn">Importar extras</button>' +
      '<input type="file" id="r2-backupfile" accept="application/json" style="display:none"></div></div>';
  }

  function tabImportar() {
    var native = !!(window.NakBridge && window.NakBridge.pickFolder);
    return '<div class="r2-card"><h3>Importar PDFs do aparelho</h3>' +
      (native
        ? '<div class="r2-row"><button class="r2-btn" id="r2-pickfolder">Escolher pasta (Downloads…)</button>' +
          '<button class="r2-btn ghost" id="r2-pickpdfs">Escolher PDFs</button></div>' +
          '<p class="r2-note">Você escolhe a pasta uma vez e o Android guarda a permissão. Só os PDFs de lá entram na biblioteca. Também dá pra abrir um PDF de outro app com "Abrir com → Leitor e Conversor PDF" ou compartilhar pra cá.</p>'
        : '<input type="file" id="r2-importfiles" accept="application/pdf" multiple style="display:none">' +
          '<button class="r2-btn" id="r2-importbtn">Escolher PDFs</button>' +
          '<p class="r2-note">No app instalado (APK), também dá pra escolher uma pasta do celular e abrir PDF de outro app com "Abrir com".</p>') +
      '<div id="r2-importstatus" class="r2-status"></div></div>';
  }

  /* ---------- rodada 3: dividir, resumo, comparar ---------- */
  function tabDividir() {
    var m = state.splitMode;
    var modes = [["intervalos", "Por intervalos"], ["blocos", "Blocos de páginas"], ["pagina", "Página a página"]];
    return '<div class="r2-card"><h3>Dividir este PDF</h3>' +
      '<p class="r2-note">Documento com ' + state.totalPages + ' página(s). Cada parte vira um PDF novo na biblioteca e o original fica como está.</p>' +
      '<div class="r2-row">' + modes.map(function (x) {
        return '<button class="r2-chip' + (m === x[0] ? " on" : "") + '" data-splitmode="' + x[0] + '">' + x[1] + "</button>";
      }).join("") + "</div>" +
      (m === "intervalos"
        ? '<div style="margin-top:12px"><input type="text" id="r3-ranges" placeholder="Ex.: 1-3, 5, 8-10 (cada trecho vira um arquivo)"></div>'
        : m === "blocos"
          ? '<div style="margin-top:12px"><input type="text" inputmode="numeric" id="r3-blocksize" placeholder="Páginas por parte (ex.: 10)"></div>'
          : '<p class="r2-note" style="margin-top:12px">Cada página vira um arquivo separado' +
            (state.totalPages > 100 ? " — mas são " + state.totalPages + " páginas e o limite é 100 partes por vez, use intervalos ou blocos." : ".") + "</p>") +
      '<div class="r2-row" style="margin-top:12px"><button class="r2-btn" id="r3-split">Dividir e salvar as partes</button></div>' +
      '<div id="r3-splitresult" class="r2-status"></div></div>';
  }
  function parseRanges(text) {
    var out = [];
    String(text || "").split(",").forEach(function (part) {
      var m = /^\s*(\d+)\s*(?:-\s*(\d+))?\s*$/.exec(part);
      if (m) out.push([Number(m[1]), Number(m[2] || m[1])]);
    });
    return out;
  }

  function tabResumo() {
    return '<div class="r2-card"><h3>Resumo de anotações e grifos</h3>' +
      '<p class="r2-note">Junta marcadores, marca-texto, sublinhados e desenhos deste documento num arquivo de texto (.txt) solto, com a página e um trecho de cada um. Dá pra compartilhar ou baixar.</p>' +
      '<div class="r2-row"><button class="r2-btn" id="r3-resumo-build">Montar resumo</button>' +
      '<button class="r2-btn ghost" id="r3-resumo-share">Compartilhar .txt</button>' +
      '<button class="r2-btn ghost" id="r3-resumo-download">Baixar .txt</button></div>' +
      '<textarea id="r3-resumo-text" style="margin-top:12px;min-height:180px" placeholder="O resumo aparece aqui…">' +
      esc(state.resumoText) + "</textarea></div>";
  }
  async function buildResumo() {
    if (!state.file) throw new Error("Escolha um documento primeiro.");
    var lines = ["Resumo de anotações e grifos", state.file.name, ""];
    var marks = [];
    try {
      var data = await api("listBookmarks", { fileId: state.file.id });
      marks = data.bookmarks || data.items || [];
    } catch (e) { marks = []; }
    if (marks.length) {
      lines.push("MARCADORES");
      marks.slice().sort(function (a, b) { return (a.page || 0) - (b.page || 0); }).forEach(function (b) {
        lines.push("Página " + b.page + " — " + (b.title || "(sem título)") + (b.note ? ": " + b.note : ""));
      });
      lines.push("");
    }
    var pages = Object.keys(state.annotations).filter(function (p) { return state.annotations[p].length; })
      .map(Number).sort(function (a, b) { return a - b; });
    var kindLabel = { highlight: "Marca-texto", underline: "Sublinhado", draw: "Desenho" };
    if (pages.length) {
      lines.push("GRIFOS E MARCAÇÕES");
      for (var i = 0; i < pages.length; i++) {
        var p = pages[i];
        var kinds = {};
        state.annotations[p].forEach(function (it) { kinds[it.kind] = (kinds[it.kind] || 0) + 1; });
        var desc = Object.keys(kinds).map(function (k) {
          return kinds[k] + "× " + (kindLabel[k] || k).toLowerCase();
        }).join(", ");
        var trecho = "";
        try {
          var td = await api("extractText", { id: state.file.id, dataBase64: await fileBytes(), fromPage: p, maxPages: 1 });
          trecho = ((td.pages && td.pages[0] && td.pages[0].text) || "").replace(/\s+/g, " ").trim();
        } catch (e) { trecho = ""; }
        if (!trecho && state.ocr[p]) trecho = state.ocr[p].replace(/\s+/g, " ").trim();
        lines.push("Página " + p + " — " + desc + (trecho ? '\n  "' + trecho.slice(0, 220) + (trecho.length > 220 ? "…" : "") + '"' : ""));
      }
      lines.push("");
    }
    if (!marks.length && !pages.length)
      lines.push("Nenhum marcador ou grifo neste documento ainda. Marque em Marcar e volte aqui.");
    return lines.join("\n");
  }

  function compareSide(key) {
    var c = state.compare[key];
    if (!c) return '<div class="r3-cmp-side"><p class="r2-note">Escolha o documento.</p></div>';
    var f = state.files.find(function (x) { return x.id === c.fileId; });
    return '<div class="r3-cmp-side">' +
      '<div class="r3-cmp-name">' + esc(f ? f.name : "") + "</div>" +
      '<div class="r3-cmp-scroll">' + (c.img
        ? '<img src="' + c.img + '" style="width:' + c.zoom + '%" alt="">'
        : '<p class="r2-note">Carregando página…</p>') + "</div>" +
      '<div class="r3-cmp-ctl"><button data-cmp="' + key + ':-1" aria-label="Página anterior">‹</button>' +
      "<span>" + c.page + " / " + c.total + "</span>" +
      '<button data-cmp="' + key + ':1" aria-label="Próxima página">›</button>' +
      '<button data-cmpzoom="' + key + ':-25" aria-label="Diminuir zoom">−</button>' +
      '<button data-cmpzoom="' + key + ':25" aria-label="Aumentar zoom">+</button></div></div>';
  }
  function tabComparar() {
    var opts = function (sel) {
      return state.files.map(function (f) {
        return '<option value="' + f.id + '"' + (f.id === sel ? " selected" : "") + ">" + esc(f.name) + "</option>";
      }).join("");
    };
    var a = state.compare.a, b = state.compare.b;
    return '<div class="r2-card"><h3>Comparar dois PDFs</h3>' +
      '<p class="r2-note">Lado a lado, cada um com página, rolagem e zoom próprios. Deita o celular pra ver maior.</p>' +
      '<div class="r3-cmp-pick"><select id="r3-cmp-a" aria-label="Primeiro documento">' + opts(a && a.fileId) + "</select>" +
      '<select id="r3-cmp-b" aria-label="Segundo documento">' + opts(b && b.fileId) + "</select></div>" +
      '<div class="r3-cmp">' + compareSide("a") + compareSide("b") + "</div></div>";
  }
  async function loadCompare(key) {
    var c = state.compare[key];
    if (!c) return;
    var f = state.files.find(function (x) { return x.id === c.fileId; });
    if (!f) return;
    try {
      if (!c.bytes) {
        var r = await fetch(f.url);
        c.bytes = bufToB64(await r.arrayBuffer());
      }
      var data = await api("renderPages", { id: f.id, pages: [c.page], scale: 2, dataBase64: c.bytes });
      if (data.totalPages) c.total = data.totalPages;
      c.page = Math.min(Math.max(1, c.page), c.total || 1);
      c.img = data.pages && data.pages[0] ? data.pages[0].url : null;
    } catch (e) { c.img = null; status("Comparar: " + e.message); }
    if (state.tab === "comparar") render();
  }
  function initCompare() {
    if (!state.files.length) return;
    if (!state.compare.a || !state.files.some(function (f) { return f.id === state.compare.a.fileId; })) {
      var cur = state.file || state.files[0];
      state.compare.a = { fileId: cur.id, page: state.page || 1, total: cur.pageCount || 1, img: null, zoom: 100, bytes: null };
      loadCompare("a");
    }
    if (!state.compare.b || !state.files.some(function (f) { return f.id === state.compare.b.fileId; })) {
      var other = state.files.find(function (f) { return f.id !== state.compare.a.fileId; }) || state.files[0];
      state.compare.b = { fileId: other.id, page: 1, total: other.pageCount || 1, img: null, zoom: 100, bytes: null };
      loadCompare("b");
    }
  }

  var TABS = [["marcar", "✏️ Marcar"], ["sumario", "☰ Sumário"], ["assinar", "✍️ Assinar"],
    ["ocr", "🔎 OCR"], ["texto", "Aa Texto"], ["pagina", "📖 Página"],
    ["dividir", "✂️ Dividir"], ["resumo", "📝 Resumo"], ["comparar", "⚖️ Comparar"],
    ["proteger", "🔒 Proteger"], ["importar", "📥 Importar"], ["backup", "🗄️ Backup"]];

  function render() {
    var body = $("#r2-body"); if (!body) return;
    document.querySelectorAll(".r2-tab").forEach(function (t) {
      t.classList.toggle("on", t.dataset.tab === state.tab);
    });
    var lbl = $("#r2-pagelbl");
    if (lbl) lbl.textContent = state.page + " / " + state.totalPages;
    var html = { marcar: tabMarcar, sumario: tabSumario, assinar: tabAssinar, ocr: tabOcr,
      texto: tabTexto, pagina: tabPagina, dividir: tabDividir, resumo: tabResumo,
      comparar: tabComparar, proteger: tabProteger, importar: tabImportar, backup: tabBackup }[state.tab]();
    body.innerHTML = html + '<div id="r2-status" class="r2-status"></div>';
    bindTab();
    var img = $("#r2-pagewrap img.page");
    if (img) { if (img.complete) { cropMargins(img); drawAnnotations(); } else img.onload = function () { cropMargins(img); drawAnnotations(); }; }
  }

  function on(id, ev, fn) { var el = $(id); if (el) el.addEventListener(ev, fn); }

  function bindTab() {
    // Marcar
    document.querySelectorAll("[data-tool]").forEach(function (b) {
      b.onclick = function () { state.tool = b.dataset.tool; render(); };
    });
    document.querySelectorAll("[data-color]").forEach(function (b) {
      b.onclick = function () { state.color = b.dataset.color; render(); };
    });
    bindDraw();
    on("#r2-undo", "click", async function () {
      if (pageItems().length) { state.annotations[state.page].pop(); await saveAnnotations().catch(function () {}); drawAnnotations(); }
    });
    on("#r2-clearpage", "click", async function () {
      state.annotations[state.page] = []; await saveAnnotations().catch(function () {}); drawAnnotations(); status("Marcações desta página apagadas.");
    });
    on("#r2-flatten", "click", async function () {
      var pages = Object.keys(state.annotations).filter(function (p) { return state.annotations[p].length; })
        .map(function (p) { return { page: Number(p), items: state.annotations[p] }; });
      if (!pages.length) { status("Faça pelo menos uma marcação antes de exportar."); return; }
      status("Gerando cópia com as marcações…");
      try {
        var res = await r2("/r2/flatten", { name: baseName() + "-marcado.pdf", dataBase64: await fileBytes(), pages: pages });
        status("Cópia salva na biblioteca: " + res.file.name + " (" + fmtSize(res.file.size) + "). O original não mudou.");
        toast("Cópia marcada salva 📄");
      } catch (e) { status("Falhou: " + e.message); }
    });
    // Sumário
    if (state.tab === "sumario") { loadOutline(); loadThumbs(false); }
    on("#r2-morethumbs", "click", function () { loadThumbs(true); });
    // Assinar
    bindSigPad(); bindStamp();
    on("#r2-sigredo", "click", function () { state.signature = null; render(); });
    on("#r2-sigdel", "click", async function () {
      state.signature = null;
      await r2("/r2/kv", { key: "signature", value: null }).catch(function () {});
      status("Assinatura apagada do app."); render();
    });
    on("#r2-addtext", "click", function () {
      var v = ($("#r2-filltext") || {}).value || "";
      if (!v.trim()) { status("Escreva o texto primeiro."); return; }
      state.stampTexts.push({ text: v.trim(), x: 0.1, y: 0.9 - state.stampTexts.length * 0.04, size: 14 });
      render(); status("Texto adicionado. Toque em Gerar PDF assinado.");
    });
    on("#r2-dosign", "click", async function () {
      if (!state.signature && !state.stampTexts.length) { status("Desenhe a assinatura ou adicione um texto primeiro."); return; }
      status("Gerando PDF assinado…");
      try {
        var res = await r2("/r2/stamp", {
          name: baseName() + "-assinado.pdf", dataBase64: await fileBytes(), page: state.page,
          signaturePngBase64: state.signature ? state.signature.split(",")[1] : null,
          signature: state.stamp, texts: state.stampTexts,
        });
        status("PDF assinado salvo na biblioteca: " + res.file.name + ". O original não mudou.");
        toast("PDF assinado salvo ✍️");
      } catch (e) { status("Falhou: " + e.message); }
    });
    // OCR
    on("#r2-ocrpage", "click", function () { runOcr([state.page]); });
    on("#r2-ocrall", "click", function () {
      var pages = []; for (var p = 1; p <= state.totalPages; p++) pages.push(p);
      runOcr(pages);
    });
    on("#r2-ocrcancel", "click", function () { state.ocrAbort = true; });
    on("#r2-ocrfind", "click", function () {
      var q = (($("#r2-ocrsearch") || {}).value || "").trim().toLowerCase();
      var el = $("#r2-ocrresults"); if (!el) return;
      if (!q) { el.textContent = "Escreva o termo pra buscar."; return; }
      var hits = [];
      Object.keys(state.ocr).forEach(function (p) {
        var t = state.ocr[p], i = t.toLowerCase().indexOf(q);
        if (i >= 0) hits.push("Página " + p + ": …" + t.slice(Math.max(0, i - 40), i + q.length + 40).replace(/\n/g, " ") + "…");
      });
      el.textContent = hits.length ? hits.join("\n") : "Não achei \"" + q + "\" no texto reconhecido. Rode o OCR nas páginas primeiro.";
    });
    on("#r2-ocrcopy", "click", async function () {
      var ta = $("#r2-ocrtext");
      try { await navigator.clipboard.writeText(ta.value); toast("Texto copiado"); }
      catch (e) { ta.select(); document.execCommand("copy"); toast("Texto copiado"); }
    });
    on("#r2-ocrspeak", "click", function () {
      var ta = $("#r2-ocrtext");
      if (!ta.value.trim()) { status("Nada pra ouvir ainda — rode o OCR."); return; }
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(ta.value); u.lang = "pt-BR";
      speechSynthesis.speak(u);
    });
    on("#r2-ocrphotobtn", "click", function () { $("#r2-ocrphoto").click(); });
    on("#r2-ocrphoto", "change", async function (e) {
      var f = e.target.files[0]; if (!f) return;
      status("Reconhecendo a foto… alguns segundos.");
      try {
        var b64 = bufToB64(await f.arrayBuffer());
        var res = await r2("/r2/ocr", { imageBase64: b64 });
        var ta = $("#r2-ocrtext"); if (ta) ta.value = res.text;
        status(res.text ? "Foto reconhecida." : "Não reconheci texto nessa foto. Tente uma foto mais nítida e reta.");
      } catch (err) { status("OCR da foto falhou: " + err.message); }
    });
    // Texto
    if (state.tab === "texto") loadPageText();
    on("#r2-copy", "click", async function () {
      var s = selectedText(); if (!s) return;
      try { await navigator.clipboard.writeText(s); } catch (e) { $("#r2-seltext").select(); document.execCommand("copy"); }
      toast("Copiado");
    });
    on("#r2-dict", "click", async function () {
      var word = selectedText().split(/\s+/)[0].replace(/[^\p{L}-]/gu, "");
      var el = $("#r2-textresult"); if (!word) return;
      el.textContent = "Buscando significado de \"" + word + "\" (internet)…";
      try {
        var r = await fetch("https://api.dictionaryapi.dev/api/v2/entries/pt/" + encodeURIComponent(word.toLowerCase()));
        if (!r.ok) r = await fetch("https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(word.toLowerCase()));
        if (!r.ok) throw new Error("não achei");
        var j = await r.json();
        var defs = [];
        (j[0].meanings || []).forEach(function (m) {
          (m.definitions || []).slice(0, 2).forEach(function (d) { defs.push("• (" + m.partOfSpeech + ") " + d.definition); });
        });
        el.textContent = word + "\n" + defs.slice(0, 4).join("\n");
      } catch (e) { el.textContent = "Não achei o significado de \"" + word + "\" (precisa de internet)."; }
    });
    on("#r2-translate", "click", async function () {
      var s = selectedText().slice(0, 450);
      var el = $("#r2-textresult"); if (!s) return;
      el.textContent = "Traduzindo (o trecho selecionado vai pro serviço gratuito)…";
      try {
        var r = await fetch("https://api.mymemory.translated.net/get?q=" + encodeURIComponent(s) + "&langpair=autodetect|pt-BR");
        var j = await r.json();
        var t = j && j.responseData && j.responseData.translatedText;
        el.textContent = t ? "Tradução:\n" + t : "Não consegui traduzir agora.";
      } catch (e) { el.textContent = "Tradução precisa de internet. Sem conexão, use Copiar."; }
    });
    // Página
    on("#r2-double", "click", async function () {
      state.settings.double = !state.settings.double; saveSettings();
      await loadPageImage(); render();
    });
    on("#r2-crop", "click", function () {
      state.settings.crop = !state.settings.crop; saveSettings(); render();
    });
    on("#r2-dark", "click", function () {
      state.settings.dark = !state.settings.dark; saveSettings(); render();
      toast(state.settings.dark ? "Página escura ligada 🌙" : "Página escura desligada");
    });
    on("#r2-bright", "input", function (e) {
      state.settings.brightness = Number(e.target.value);
      document.querySelectorAll("#r2-pagewrap img.page").forEach(function (img) {
        img.style.filter = pageFilter();
      });
      applyBrightnessToReader();
    });
    on("#r2-bright", "change", saveSettings);
    on("#r2-brightapply", "click", function () {
      state.settings.applyBrightness = !state.settings.applyBrightness; saveSettings(); render();
    });
    // Proteger
    on("#r2-protect", "click", async function () {
      var pw = ($("#r2-newpass") || {}).value || "";
      if (pw.length < 4) { status("Senha muito curta (mínimo 4 caracteres)."); return; }
      status("Gerando cópia com senha…");
      try {
        var res = await r2("/r2/protect", { name: baseName() + "-com-senha.pdf", dataBase64: await fileBytes(), password: pw });
        status("Cópia com senha salva: " + res.file.name + ". Guarde a senha — sem ela a cópia não abre.");
        toast("Cópia protegida 🔒");
      } catch (e) { status("Falhou: " + e.message); }
    });
    on("#r2-unprotect", "click", async function () {
      var pw = ($("#r2-oldpass") || {}).value || "";
      if (!pw) { status("Digite a senha atual do PDF."); return; }
      status("Gerando cópia sem senha…");
      try {
        var res = await r2("/r2/unprotect", { name: baseName() + "-sem-senha.pdf", dataBase64: await fileBytes(), password: pw });
        status("Cópia sem senha salva: " + res.file.name + ".");
        toast("Cópia sem senha salva");
      } catch (e) { status(e.message); }
    });
    on("#r2-compress", "click", async function () {
      status("Comprimindo…");
      try {
        var res = await r2("/r2/compress", { name: baseName() + "-comprimido.pdf", dataBase64: await fileBytes() });
        var pct = res.before ? Math.round((1 - res.after / res.before) * 100) : 0;
        var msg = "Antes: " + fmtSize(res.before) + " → depois: " + fmtSize(res.after) +
          (pct > 0 ? " (" + pct + "% menor)" : " (já estava otimizado)") + ". Cópia salva: " + res.file.name + ".";
        var el = $("#r2-compressresult"); if (el) el.textContent = msg;
        status(msg); toast("Comprimido 🗜️");
      } catch (e) { status("Falhou: " + e.message); }
    });
    on("#r2-backupexport", "click", async function () {
      try {
        var data = await r2("/r2/backup");
        var blob = new Blob([JSON.stringify(data)], { type: "application/json" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob); a.download = "leitor-pdf-extras-backup.json"; a.click();
        status("Backup dos extras exportado (marcações, assinatura, OCR, ajustes).");
      } catch (e) { status("Falhou: " + e.message); }
    });
    on("#r2-backupimportbtn", "click", function () { $("#r2-backupfile").click(); });
    on("#r2-backupfile", "change", async function (e) {
      var f = e.target.files[0]; if (!f) return;
      try {
        var data = JSON.parse(await f.text());
        var res = await r2("/r2/backup-import", { data: data.rodada2 ? data : (data.extras || data) });
        if (res.semExtras || !res.imported) status("Esse arquivo não tem extras (backup antigo da biblioteca importa na tela principal).");
        else status("Extras importados: " + res.imported + " item(ns)." + (res.skipped ? " " + res.skipped + " pulado(s) por não achar o arquivo na biblioteca." : ""));
        if (state.file) await selectFile(state.file.id, true);
      } catch (err) { status("Importação falhou: " + err.message); }
    });
    // Rodada 3: dividir
    document.querySelectorAll("[data-splitmode]").forEach(function (b) {
      b.onclick = function () { state.splitMode = b.dataset.splitmode; render(); };
    });
    on("#r3-split", "click", async function () {
      if (!state.file) { status("Escolha um documento primeiro."); return; }
      var body = { mode: state.splitMode, baseName: baseName(), dataBase64: await fileBytes() };
      if (state.splitMode === "intervalos") {
        body.ranges = parseRanges(($("#r3-ranges") || {}).value);
        if (!body.ranges.length) { status("Escreva os intervalos, ex.: 1-3, 5, 8-10."); return; }
      }
      if (state.splitMode === "blocos") {
        body.blockSize = Number(($("#r3-blocksize") || {}).value || 0);
        if (!body.blockSize) { status("Escreva quantas páginas por parte, ex.: 10."); return; }
      }
      status("Dividindo…");
      try {
        var res = await r2("/r2/split", body);
        var msg = res.files.length + " parte(s) salva(s) na biblioteca:\n" +
          res.files.map(function (f) { return "• " + f.name + " (" + f.pageCount + " pág., " + fmtSize(f.size) + ")"; }).join("\n");
        var el = $("#r3-splitresult"); if (el) el.textContent = msg;
        status("Pronto. O original não mudou.");
        toast("PDF dividido ✂️");
        await loadFiles(state.file.id);
        state.tab = "dividir"; render();
        var el2 = $("#r3-splitresult"); if (el2) el2.textContent = msg;
      } catch (e) { status("Falhou: " + e.message); }
    });
    // Rodada 3: resumo
    on("#r3-resumo-build", "click", async function () {
      status("Montando o resumo…");
      try {
        state.resumoText = await buildResumo();
        var ta = $("#r3-resumo-text"); if (ta) ta.value = state.resumoText;
        status("Resumo pronto. Compartilhe ou baixe o .txt.");
      } catch (e) { status("Falhou: " + e.message); }
    });
    var resumoFile = async function () {
      if (!state.resumoText) state.resumoText = await buildResumo();
      return new File([state.resumoText], baseName() + "-anotacoes.txt", { type: "text/plain" });
    };
    on("#r3-resumo-download", "click", async function () {
      try {
        var f = await resumoFile();
        var a = document.createElement("a");
        a.href = URL.createObjectURL(f); a.download = f.name; a.click();
        status("Arquivo " + f.name + " baixado.");
      } catch (e) { status("Falhou: " + e.message); }
    });
    on("#r3-resumo-share", "click", async function () {
      try {
        var f = await resumoFile();
        if (navigator.canShare && navigator.canShare({ files: [f] })) {
          await navigator.share({ files: [f], title: f.name });
          status("Resumo compartilhado.");
        } else {
          var a = document.createElement("a");
          a.href = URL.createObjectURL(f); a.download = f.name; a.click();
          status("Este aparelho não compartilha arquivo direto daqui, então baixei o .txt pra você enviar.");
        }
      } catch (e) { if (e.name !== "AbortError") status("Falhou: " + e.message); }
    });
    // Rodada 3: comparar
    if (state.tab === "comparar") initCompare();
    ["a", "b"].forEach(function (key) {
      on("#r3-cmp-" + key, "change", function (e) {
        var f = state.files.find(function (x) { return x.id === Number(e.target.value); });
        if (!f) return;
        state.compare[key] = { fileId: f.id, page: 1, total: f.pageCount || 1, img: null, zoom: 100, bytes: null };
        render(); loadCompare(key);
      });
    });
    document.querySelectorAll("[data-cmp]").forEach(function (b) {
      b.onclick = function () {
        var parts = b.dataset.cmp.split(":"), c = state.compare[parts[0]];
        if (!c) return;
        c.page = Math.min(Math.max(1, c.page + Number(parts[1])), c.total || 1);
        c.img = null; render(); loadCompare(parts[0]);
      };
    });
    document.querySelectorAll("[data-cmpzoom]").forEach(function (b) {
      b.onclick = function () {
        var parts = b.dataset.cmpzoom.split(":"), c = state.compare[parts[0]];
        if (!c) return;
        c.zoom = Math.min(300, Math.max(50, c.zoom + Number(parts[1])));
        render();
      };
    });
    // Importar
    on("#r2-pickfolder", "click", function () { window.NakBridge.pickFolder(); });
    on("#r2-pickpdfs", "click", function () { window.NakBridge.pickPdfs(); });
    on("#r2-importbtn", "click", function () { $("#r2-importfiles").click(); });
    on("#r2-importfiles", "change", async function (e) {
      var files = Array.from(e.target.files || []);
      for (var i = 0; i < files.length; i++) {
        status("Importando " + files[i].name + "…");
        try {
          await api("uploadFile", { name: files[i].name, mime: "application/pdf", dataBase64: bufToB64(await files[i].arrayBuffer()) });
        } catch (err) { status("Falhou em " + files[i].name + ": " + err.message); }
      }
      status(files.length + " PDF(s) importado(s) pra biblioteca.");
      toast("Importado pra biblioteca 📥");
      await loadFiles(state.file && state.file.id);
    });
  }

  /* ---------- importação vinda do Android (16) ---------- */
  var importChunks = {};
  window.__nakImportStart = function (id, name) { importChunks[id] = { name: name, parts: [] }; };
  window.__nakImportChunk = function (id, chunk) { if (importChunks[id]) importChunks[id].parts.push(chunk); };
  window.__nakImportEnd = async function (id) {
    var item = importChunks[id]; delete importChunks[id];
    if (!item) return;
    try {
      var res = await api("uploadFile", { name: item.name, mime: "application/pdf", dataBase64: item.parts.join("") });
      toast("Importado: " + item.name + " 📄");
      await loadFiles(res.file.id);
      openSheet();
    } catch (e) { toast("Não importou " + item.name + ": " + e.message); }
  };
  window.__nakImportPdf = function (name, b64) {
    var id = "one" + Date.now();
    window.__nakImportStart(id, name);
    window.__nakImportChunk(id, b64);
    window.__nakImportEnd(id);
  };
  window.__nakImportStatus = function (msg) {
    var el = $("#r2-importstatus");
    if (el) el.textContent = msg; else toast(msg);
  };

  /* ---------- montagem ---------- */
  function openSheet() {
    $("#r2-sheet").classList.add("open");
    loadFiles(state.file && state.file.id).catch(function (e) { status(e.message); });
  }
  function build() {
    if ($("#r2-fab")) return;
    var fab = document.createElement("button");
    fab.id = "r2-fab"; fab.textContent = "✎"; fab.title = "Marcar, assinar, OCR e mais";
    fab.setAttribute("aria-label", "Extras do leitor: marcar, sumário, assinar, OCR");
    document.body.appendChild(fab);
    var toastEl = document.createElement("div"); toastEl.id = "r2-toast";
    document.body.appendChild(toastEl);
    var sheet = document.createElement("div");
    sheet.id = "r2-sheet";
    sheet.innerHTML =
      '<div id="r2-panel"><div id="r2-head"><h2>Extras do leitor</h2>' +
      '<button id="r2-close" aria-label="Fechar">✕</button></div>' +
      '<div id="r2-docrow"><select id="r2-doc" aria-label="Documento"></select>' +
      '<div class="r2-pager"><button id="r2-prev" aria-label="Página anterior">‹</button>' +
      '<span id="r2-pagelbl">– / –</span><button id="r2-next" aria-label="Próxima página">›</button></div></div>' +
      '<div id="r2-tabs">' + TABS.map(function (t) {
        return '<button class="r2-tab" data-tab="' + t[0] + '">' + t[1] + "</button>";
      }).join("") + "</div>" +
      '<div id="r2-body"></div></div>';
    document.body.appendChild(sheet);
    fab.onclick = openSheet;
    $("#r2-close").onclick = function () { sheet.classList.remove("open"); };
    sheet.addEventListener("click", function (e) { if (e.target === sheet) sheet.classList.remove("open"); });
    $("#r2-doc").addEventListener("change", function (e) { selectFile(e.target.value); });
    $("#r2-prev").onclick = function () { gotoPage(state.page - (state.settings.double ? 2 : 1)); };
    $("#r2-next").onclick = function () { gotoPage(state.page + (state.settings.double ? 2 : 1)); };
    document.querySelectorAll(".r2-tab").forEach(function (t) {
      t.onclick = function () { state.tab = t.dataset.tab; render(); };
    });
    render();
    // Rodada 3: página escura/brilho valem no leitor principal desde a abertura
    // e nas páginas que entram na rolagem depois.
    r2("/r2/state").then(function (st) {
      if (st.kv && st.kv.settings) {
        state.settings = Object.assign(state.settings, st.kv.settings);
        applyBrightnessToReader();
      }
    }).catch(function () {});
    var obsTimer = null;
    new MutationObserver(function () {
      if (!state.settings.dark && !state.settings.applyBrightness) return;
      clearTimeout(obsTimer);
      obsTimer = setTimeout(applyBrightnessToReader, 120);
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();

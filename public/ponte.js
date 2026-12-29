/* Ponte Android — Leitor e Conversor PDF (standalone v1.9.1).
   O app em si é o mesmo do espaço (ZIP, AudioBox, 10 idiomas, temas).
   Esta ponte só liga o APK ao app: "abrir com"/compartilhar um PDF ou
   zip de outro app importa pra biblioteca, e os botões de importar
   usam o seletor nativo do aparelho quando ele existe. */
(function () {
  "use strict";

  var toastTimer = null;
  function toast(msg) {
    var el = document.getElementById("ponte-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "ponte-toast";
      el.setAttribute("role", "status");
      el.style.cssText =
        "position:fixed;left:50%;bottom:96px;transform:translateX(-50%);" +
        "z-index:9999;max-width:88vw;padding:12px 18px;border-radius:999px;" +
        "background:#fff;color:#000;font:600 14px system-ui,sans-serif;" +
        "box-shadow:0 8px 30px rgba(0,0,0,.45);text-align:center;display:none";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.display = "block";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.style.display = "none"; }, 3600);
  }

  function mimeDe(nome) {
    var ext = String(nome || "").toLowerCase().split(".").pop();
    var mapa = {
      pdf: "application/pdf", zip: "application/zip",
      jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png",
      webp: "image/webp", txt: "text/plain", mp3: "audio/mpeg",
      m4a: "audio/mp4", wav: "audio/wav", mp4: "video/mp4",
    };
    return mapa[ext] || "application/octet-stream";
  }

  var pendentes = 0;
  var recarregarTimer = null;
  function agendarRecarregar() {
    clearTimeout(recarregarTimer);
    recarregarTimer = setTimeout(function () {
      if (pendentes <= 0) window.location.reload();
      else agendarRecarregar();
    }, 1600);
  }

  var importChunks = {};
  window.__nakImportStart = function (id, name) {
    importChunks[id] = { name: name, parts: [] };
    pendentes++;
  };
  window.__nakImportChunk = function (id, chunk) {
    if (importChunks[id]) importChunks[id].parts.push(chunk);
  };
  window.__nakImportEnd = function (id) {
    var item = importChunks[id];
    delete importChunks[id];
    if (!item) return;
    toast("Importando " + item.name + "…");
    fetch("/actions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        action: "uploadFile",
        args: {
          name: item.name,
          mime: mimeDe(item.name),
          dataBase64: item.parts.join(""),
        },
      }),
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res && res.error) throw new Error(res.error);
        toast("Importado: " + item.name);
      })
      .catch(function () { toast("Não importou " + item.name + ". Tenta de novo."); })
      .finally(function () {
        pendentes = Math.max(0, pendentes - 1);
        agendarRecarregar();
      });
  };
  window.__nakImportPdf = function (name, b64) {
    var id = "one" + Date.now();
    window.__nakImportStart(id, name);
    window.__nakImportChunk(id, b64);
    window.__nakImportEnd(id);
  };
  window.__nakImportStatus = function (msg) { toast(msg); };

  /* Botões "Escolher PDFs" / "Escolher uma pasta" da folha de importar:
     no APK, usa o seletor nativo (pasta de verdade); no navegador,
     fica o seletor de arquivos normal do app. */
  document.addEventListener("click", function (ev) {
    if (!window.NakBridge) return;
    var btn = ev.target && ev.target.closest ? ev.target.closest("button") : null;
    if (!btn) return;
    var texto = (btn.textContent || "").trim();
    if (texto === "Escolher uma pasta" && window.NakBridge.pickFolder) {
      ev.preventDefault();
      ev.stopPropagation();
      window.NakBridge.pickFolder();
    } else if (texto === "Escolher PDFs" && window.NakBridge.pickPdfs) {
      ev.preventDefault();
      ev.stopPropagation();
      window.NakBridge.pickPdfs();
    }
  }, true);
})();

const KEY = "brilhoAuto.servicos.v1";
let services = load();
const $ = (id) => document.getElementById(id);
const money = (n) =>
  Number(n || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
const dateBR = (value) =>
  value ? new Date(value + "T12:00:00").toLocaleDateString("pt-BR") : "—";
function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}
function save() {
  localStorage.setItem(KEY, JSON.stringify(services));
  render();
}
function esc(v = "") {
  return String(v).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
function toast(msg) {
  const el = $("toast");
  clearTimeout(el.toastTimer);
  el.textContent = msg;
  el.classList.add("show");
  el.toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}
function row(s, history = false) {
  return history
    ? `<tr><td><strong>${esc(s.client)}</strong><br><small>${esc(s.phone || "")}</small></td><td>${esc(s.vehicle)}<br><small>${esc(s.plate || s.vehicleType)}</small></td><td>${esc(s.service)}</td><td>${dateBR(s.startDate)}</td><td>${money(s.price)}</td><td><button class="action-btn" onclick="makePDF('${s.id}')">PDF</button><button class="action-btn" onclick="editService('${s.id}')">Editar</button><button class="action-btn delete" onclick="deleteService('${s.id}')">Excluir</button></td></tr>`
    : `<tr><td><strong>${esc(s.client)}</strong></td><td>${esc(s.vehicle)}</td><td>${esc(s.service)}</td><td>${dateBR(s.startDate)}</td><td>${money(s.price)}</td></tr>`;
}
function render() {
  $("stat-total").textContent = services.length;
  $("stat-revenue").textContent = money(
    services.reduce((a, s) => a + Number(s.price || 0), 0),
  );
  const recent = [...services]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 5);
  $("recent-table").innerHTML = recent.map((s) => row(s)).join("");
  $("recent-empty").style.display = recent.length ? "none" : "block";
  const q = $("search").value.toLowerCase(),
    from = $("filter-start").value,
    to = $("filter-end").value;
  const filtered = services
    .filter(
      (s) =>
        (!q ||
          [s.client, s.vehicle, s.plate, s.service]
            .join(" ")
            .toLowerCase()
            .includes(q)) &&
        (!from || s.startDate >= from) &&
        (!to || s.startDate <= to),
    )
    .sort((a, b) => b.startDate.localeCompare(a.startDate));
  $("history-table").innerHTML = filtered.map((s) => row(s, true)).join("");
  $("history-empty").style.display = filtered.length ? "none" : "block";
  $("pdf-service").innerHTML =
    '<option value="">Selecione um serviço</option>' +
    services
      .map(
        (s) =>
          `<option value="${s.id}">${esc(s.client)} — ${esc(s.vehicle)} — ${dateBR(s.startDate)}</option>`,
      )
      .join("");
}
function showPage(name) {
  document
    .querySelectorAll(".page")
    .forEach((p) => p.classList.toggle("active", p.id === "page-" + name));
  document
    .querySelectorAll(".nav-link")
    .forEach((a) => a.classList.toggle("active", a.dataset.page === name));
  const titles = {
    painel: "Visão geral",
    servicos: "Novo serviço",
    historico: "Histórico de serviços",
    relatorios: "Relatórios PDF",
  };
  $("page-title").textContent = titles[name] || "Visão geral";
  location.hash = name;
}
document.querySelectorAll("[data-page]").forEach((a) =>
  a.addEventListener("click", (e) => {
    e.preventDefault();
    showPage(a.dataset.page);
  }),
);
window.addEventListener("hashchange", () => {
  const p = location.hash.slice(1);
  if ($("page-" + p)) showPage(p);
});
$("today").textContent = new Date().toLocaleDateString("pt-BR", {
  weekday: "long",
  day: "2-digit",
  month: "long",
  year: "numeric",
});
$("service-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.currentTarget),
    data = Object.fromEntries(f.entries());
  data.price = Number(data.price);
  data.id = e.currentTarget.dataset.editing || String(Date.now());
  data.createdAt = Date.now();
  const index = services.findIndex((s) => s.id === data.id);
  if (index >= 0) {
    data.createdAt = services[index].createdAt;
    services[index] = data;
    toast("Serviço atualizado com sucesso!");
  } else {
    services.push(data);
    toast("Serviço cadastrado com sucesso!");
  }
  delete e.currentTarget.dataset.editing;
  e.currentTarget.reset();
  save();
  showPage("historico");
});
$("new-from-history").onclick = () => {
  $("service-form").reset();
  delete $("service-form").dataset.editing;
  showPage("servicos");
};
["search", "filter-start", "filter-end"].forEach((id) =>
  $(id).addEventListener("input", render),
);
$("clear-filters").onclick = () => {
  ["search", "filter-start", "filter-end"].forEach((id) => ($(id).value = ""));
  render();
};
window.deleteService = (id) => {
  if (confirm("Deseja realmente excluir este serviço?")) {
    services = services.filter((s) => s.id !== id);
    save();
    toast("Registro excluído.");
  }
};
window.editService = (id) => {
  const s = services.find((x) => x.id === id);
  if (!s) return;
  const form = $("service-form");
  Object.entries(s).forEach(([k, v]) => {
    if (form.elements[k]) form.elements[k].value = v;
  });
  form.dataset.editing = id;
  showPage("servicos");
  window.scrollTo({ top: 0, behavior: "smooth" });
  toast("Edite os campos e salve as alterações.");
};
function pdfBase() {
  if (!window.jspdf) {
    toast("Não foi possível carregar o gerador de PDF. Verifique sua conexão.");
    return null;
  }
  return new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
}
function pdfHeader(doc, title, subtitle, clientOnly = false) {
  doc.setFillColor(22, 22, 22);
  doc.rect(0, 0, 210, 39, "F");
  doc.setFillColor(197, 158, 66);
  doc.rect(0, 38, 210, 1.5, "F");
  if (window.PDF_LOGO) {
    try {
      doc.addImage(window.PDF_LOGO, "JPEG", 169, 5, 26, 26, undefined, "FAST");
    } catch {}
  }
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.text("ITAPE WASH", 15, 17);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("ESTÉTICA AUTOMOTIVA", 15, 24);
  if (clientOnly) {
    doc.setTextColor(220, 190, 120);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("CUIDANDO DO SEU SONHO!", 15, 33);
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(255, 255, 255);
  doc.text(title, 15, 52);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(105, 115, 130);
  doc.text(subtitle, 15, 59);
}
function pdfSection(doc, label, items, y) {
  doc.setFillColor(248, 243, 228);
  doc.roundedRect(15, y, 180, 8, 1, 1, "F");
  doc.setTextColor(151, 112, 30);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(label.toUpperCase(), 19, y + 5.5);
  let yy = y + 17;
  doc.setTextColor(45, 55, 70);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  items.forEach(([k, v]) => {
    doc.setFont("helvetica", "bold");
    doc.text(k + ":", 19, yy);
    doc.setFont("helvetica", "normal");
    const lines = doc.splitTextToSize(String(v || "—"), 125);
    doc.text(lines, 63, yy);
    yy += Math.max(7, lines.length * 5);
  });
  return yy + 5;
}
function makePDF(id) {
  const s = services.find((x) => x.id === id);
  if (!s) return;
  const doc = pdfBase();
  if (!doc) return;
  pdfHeader(
    doc,
    "Ficha de atendimento",
    `Documento gerado em ${new Date().toLocaleString("pt-BR")}`,
    true,
  );
  let y = pdfSection(
    doc,
    "Dados do cliente",
    [
      ["Cliente", s.client],
      ["Telefone", s.phone],
      ["E-mail", s.email],
    ],
    69,
  );
  y = pdfSection(
    doc,
    "Identificação do veículo",
    [
      ["Tipo", s.vehicleType],
      ["Marca / modelo", s.vehicle],
      ["Placa", s.plate],
      ["Cor", s.color],
    ],
    y,
  );
  y = pdfSection(
    doc,
    "Detalhes do serviço",
    [
      ["Serviço", s.service],
      ["Entrada", dateBR(s.startDate) + " " + (s.startTime || "")],
      ["Conclusão", dateBR(s.endDate) + " " + (s.endTime || "")],
      ["Valor", money(s.price)],
      ["Observações", s.notes],
    ],
    y,
  );
  doc.setFontSize(8);
  doc.setTextColor(130);
  doc.text("ITAPE WASH • Controle de serviços", 15, 287);
  doc.save(
    `ficha-${(s.client || "cliente").replace(/[^a-z0-9]/gi, "-").toLowerCase()}.pdf`,
  );
}
$("generate-client-pdf").onclick = () => {
  if (!$("pdf-service").value) {
    toast("Selecione um serviço para gerar a ficha.");
    return;
  }
  makePDF($("pdf-service").value);
};
$("generate-period-pdf").onclick = () => {
  const from = $("report-start").value,
    to = $("report-end").value;
  if (!from || !to) {
    toast("Informe a data inicial e a data final.");
    return;
  }
  if (from > to) {
    toast("A data inicial não pode ser maior que a final.");
    return;
  }
  const list = services
    .filter((s) => s.startDate >= from && s.startDate <= to)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const doc = pdfBase();
  if (!doc) return;
  pdfHeader(
    doc,
    "Relatório de serviços",
    `Período: ${dateBR(from)} até ${dateBR(to)} • Gerado em ${new Date().toLocaleString("pt-BR")}`,
  );
  let y = 70;
  doc.setFontSize(10);
  doc.setTextColor(45, 55, 70);
  doc.text(`Quantidade de serviços: ${list.length}`, 15, y);
  doc.text(
    `Total do período: ${money(list.reduce((a, s) => a + Number(s.price), 0))}`,
    110,
    y,
  );
  y += 12;
  const rows = list.map((s) => [
    dateBR(s.startDate),
    s.client,
    s.vehicle,
    s.service,
    money(s.price),
  ]);
  doc.autoTable
    ? doc.autoTable({
        startY: y,
        head: [["DATA", "CLIENTE", "VEÍCULO", "SERVIÇO", "VALOR"]],
        body: rows,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [112, 83, 27] },
      })
    : null;
  if (!doc.autoTable) {
    const headers = ["DATA", "CLIENTE", "VEÍCULO", "SERVIÇO", "VALOR"];
    let widths = [25, 38, 42, 38, 39],
      x = 15;
    doc.setFillColor(112, 83, 27);
    doc.rect(15, y - 5, 180, 9, "F");
    doc.setTextColor(255);
    headers.forEach((h, i) => {
      doc.text(h, x + 1, y);
      x += widths[i];
    });
    y += 10;
    doc.setTextColor(45, 55, 70);
    rows.forEach((r) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      x = 15;
      r.forEach((v, i) => {
        doc.text(
          doc.splitTextToSize(String(v), widths[i] - 2).slice(0, 2),
          x + 1,
          y,
        );
        x += widths[i];
      });
      y += 9;
    });
  }
  doc.save(`relatorio-${from}-a-${to}.pdf`);
  toast(`${list.length} serviço(s) incluído(s) no relatório.`);
};
render();
if (location.hash && $("page-" + location.hash.slice(1)))
  showPage(location.hash.slice(1));

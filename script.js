// Conexão pública do Supabase para sincronizar as marcações do enxoval.
const SUPABASE_URL = "https://zznoddkwkppdcavbcxzk.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_yIZz_gdmiQdUcrvXH4IvOQ_UxIcZBbf";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const sections = [
  {title:"Sono",priority:"Prioridade 1 · Essencial",icon:"🌙",items:[
    "Mini berço ou berço",
    "Colchão adequado ao berço",
    "2 a 3 jogos de lençol com elástico",
    "2 protetores impermeáveis de colchão",
    "2 mantas leves",
    "2 cueiros"
  ]},
  {title:"Higiene e banho",priority:"Prioridade 2 · Cuidados diários",icon:"🛁",items:[
    "Banheira",
    "2 a 3 toalhas com capuz",
    "6 a 10 fraldas de boca",
    "4 a 6 fraldas de ombro",
    "Sabonete líquido infantil suave",
    "Algodão",
    "Gaze",
    "Escova de cabelo infantil",
    "Cortador de unha infantil",
    "Trocador impermeável"
  ]},
  {title:"Roupinhas",priority:"Prioridade 3 · Dia a dia",icon:"🧸",items:[
    "6 bodies de manga curta",
    "6 bodies de manga longa",
    "6 calças com pezinho ou sem pezinho",
    "4 macacões",
    "3 pares de meia",
    "2 casaquinhos",
    "2 conjuntos de saída de maternidade",
    "2 touquinhas, se necessário"
  ]},
  {title:"Alimentação",priority:"Prioridade 4 · Conforme a necessidade",icon:"🍼",items:[
    "3 a 5 babadores",
    "Panos de boca extras",
    "Escovinhas para limpeza de mamadeira",
    "Mamadeiras, caso sejam necessárias",
    "Recipiente para armazenar leite, se necessário"
  ]},
  {title:"Passeio e transporte",priority:"Prioridade 5 · Segurança e praticidade",icon:"🚗",items:[
    "Bebê conforto adequado ao veículo",
    "Carrinho de bebê",
    "Bolsa maternidade",
    "Trocador portátil extra",
    "Canguru ou sling ergonômico (opcional)"
  ]},
  {title:"Maternidade",priority:"Prioridade 6 · Preparar para a chegada",icon:"🤎",items:[
    "Mala do Matteo",
    "Saquinhos organizadores de roupas",
    "Documentos e exames",
    "Roupinhas separadas por troca",
    "Fraldas para maternidade"
  ]}
];

const laterItems = [
  "Esterilizador de mamadeiras","Aquecedor de mamadeiras","Babá eletrônica",
  "Cadeira de alimentação","Brinquedos para bebês maiores","Sapatos",
  "Muitas roupas RN"
];

const categories = document.getElementById("categories");
const laterList = document.getElementById("laterList");
const saved = {};
const checkboxElements = new Map();

function updateSectionCount(index) {
  const done = sections[index].items.filter((_, i) => saved[`${index}-${i}`]).length;
  document.getElementById(`count-${index}`).textContent = `${done}/${sections[index].items.length}`;
}

function updateProgress() {
  const total = sections.reduce((sum, section) => sum + section.items.length, 0);
  const done = sections.reduce((sum, section, index) =>
    sum + section.items.filter((_, i) => saved[`${index}-${i}`]).length, 0);
  const percent = Math.round(done / total * 100);
  document.getElementById("progressPercent").textContent = `${percent}%`;
  document.getElementById("progressFill").style.width = `${percent}%`;
  document.getElementById("progressCount").textContent = `${done} de ${total} itens separados`;
}

function renderChecklist() {
  sections.forEach((section, index) => {
    const card = document.createElement("section");
    card.className = "category-card";
    card.innerHTML = `
      <div class="category-head">
        <div class="category-icon">${section.icon}</div>
        <div class="category-heading"><h3>${index + 1}. ${section.title}</h3><p>${section.priority}</p></div>
        <span class="category-count" id="count-${index}">0/${section.items.length}</span>
      </div>
      <div class="item-list"></div>`;
    const list = card.querySelector(".item-list");

    section.items.forEach((item, itemIndex) => {
      const key = `${index}-${itemIndex}`;
      const label = document.createElement("label");
      label.className = "check-item";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.id = `check-${key}`;
      const itemText = document.createElement("span");
      itemText.textContent = item;
      label.append(checkbox, itemText);
      checkboxElements.set(key, {checkbox, label});

      checkbox.addEventListener("change", async () => {
        const checked = checkbox.checked;
        saved[key] = checked;
        label.classList.toggle("done", checked);
        updateProgress();
        updateSectionCount(index);

        const { error } = await supabaseClient
          .from("enxoval_checks")
          .upsert({item_id: key, checked, updated_at: new Date().toISOString()});

        if (error) {
          console.error("Não foi possível salvar a marcação:", error);
          alert("Não foi possível sincronizar agora. Verifique sua conexão e tente novamente.");
        }
      });
      list.appendChild(label);
    });
    categories.appendChild(card);
  });

  laterItems.forEach(item => {
    const tag = document.createElement("span");
    tag.textContent = item;
    laterList.appendChild(tag);
  });
}

function applyRemoteCheck(itemId, checked) {
  if (!/^\\d+-\\d+$/.test(itemId)) return;
  const [sectionIndex, itemIndex] = itemId.split("-").map(Number);
  if (!sections[sectionIndex] || !sections[sectionIndex].items[itemIndex]) return;

  saved[itemId] = checked;
  const elements = checkboxElements.get(itemId);
  if (elements) {
    elements.checkbox.checked = checked;
    elements.label.classList.toggle("done", checked);
  }
  updateSectionCount(sectionIndex);
  updateProgress();
}

async function startSharedChecklist() {
  renderChecklist();

  const { data, error } = await supabaseClient
    .from("enxoval_checks")
    .select("item_id, checked");

  if (error) {
    console.error("Erro ao carregar as marcações:", error);
    alert("Não foi possível carregar a lista compartilhada. Confira a configuração do Supabase.");
    return;
  }

  const remoteItems = new Set((data || []).map(row => row.item_id));
  (data || []).forEach(row => applyRemoteCheck(row.item_id, row.checked));

  // Migra para o banco as marcações antigas que estavam salvas neste navegador,
  // sem sobrescrever itens que já existam no banco compartilhado.
  let oldLocal = {};
  try {
    oldLocal = JSON.parse(localStorage.getItem("matteo-enxoval-checks") || "{}");
  } catch (e) {
    console.warn("Não foi possível ler as marcações locais antigas.", e);
  }

  const legacyRows = Object.entries(oldLocal)
    .filter(([itemId, checked]) => checked === true && !remoteItems.has(itemId))
    .map(([item_id]) => ({item_id, checked: true}));

  if (legacyRows.length) {
    const { error: migrationError } = await supabaseClient
      .from("enxoval_checks")
      .upsert(legacyRows);
    if (migrationError) console.error("Erro ao migrar marcações antigas:", migrationError);
    else {
      legacyRows.forEach(row => applyRemoteCheck(row.item_id, true));
    }
  }

  supabaseClient
    .channel("enxoval-checks-live")
    .on("postgres_changes", {
      event: "*",
      schema: "public",
      table: "enxoval_checks"
    }, payload => {
      const row = payload.new && payload.new.item_id ? payload.new : payload.old;
      if (row && typeof row.item_id === "string") {
        applyRemoteCheck(row.item_id, row.checked === true);
      }
    })
    .subscribe(status => console.log("Sincronização do enxoval:", status));
}

startSharedChecklist();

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
const saved = JSON.parse(localStorage.getItem("matteo-enxoval-checks") || "{}");

sections.forEach((section, index) => {
  const card = document.createElement("section");
  card.className = "category-card";
  const doneInSection = section.items.filter((_, i) => saved[`${index}-${i}`]).length;
  card.innerHTML = `
    <div class="category-head">
      <div class="category-icon">${section.icon}</div>
      <div class="category-heading"><h3>${index + 1}. ${section.title}</h3><p>${section.priority}</p></div>
      <span class="category-count" id="count-${index}">${doneInSection}/${section.items.length}</span>
    </div>
    <div class="item-list"></div>`;
  const list = card.querySelector(".item-list");
  section.items.forEach((item, itemIndex) => {
    const key = `${index}-${itemIndex}`;
    const label = document.createElement("label");
    label.className = `check-item${saved[key] ? " done" : ""}`;
    label.innerHTML = `<input type="checkbox" ${saved[key] ? "checked" : ""}><span>${item}</span>`;
    label.querySelector("input").addEventListener("change", event => {
      saved[key] = event.target.checked;
      if (!event.target.checked) delete saved[key];
      localStorage.setItem("matteo-enxoval-checks", JSON.stringify(saved));
      label.classList.toggle("done", event.target.checked);
      updateProgress();
      updateSectionCount(index);
    });
    list.appendChild(label);
  });
  categories.appendChild(card);
});

const laterList = document.getElementById("laterList");
laterItems.forEach(item => {
  const tag = document.createElement("span");
  tag.textContent = item;
  laterList.appendChild(tag);
});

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
updateProgress();

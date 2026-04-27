// estado simples da aplicação
let lista = [];
let idAtual = 1;
let filtro = "todas";
let idExcluir = null;

const MAX = 150;

// pegando elementos
const input = document.getElementById("input-tarefa");
const prioridadeSel = document.getElementById("select-prioridade");
const btnAdd = document.getElementById("btn-adicionar");
const contador = document.getElementById("contador-chars");
const ul = document.getElementById("lista-tarefas");
const vazio = document.getElementById("lista-vazia");
const resumo = document.getElementById("resumo-tarefas");

const toast = document.getElementById("toast");

const modal = document.getElementById("modal-overlay");
const btnOk = document.getElementById("btn-confirmar-exclusao");
const btnCancel = document.getElementById("btn-cancelar-exclusao");

const filtrosBtn = document.querySelectorAll(".btn-filtro");


// adicionar tarefa
function addTask() {
  let texto = input.value.trim();

  if (texto === "") {
    showToast("⚠️ Digite algo primeiro.");
    input.focus();
    return;
  }

  if (texto.length > MAX) {
    showToast("⚠️ Passou do limite.");
    return;
  }

  lista.push({
    id: idAtual++,
    texto: texto,
    feito: false,
    prioridade: prioridadeSel.value
  });

  input.value = "";
  updateCount();

  render();
  showToast("✅ Adicionada");
}


// remover (abre modal)
function pedirRemover(id) {
  idExcluir = id;
  modal.classList.remove("hidden");
}

function confirmarRemover() {
  lista = lista.filter(t => t.id !== idExcluir);
  idExcluir = null;

  fecharModal();
  render();
  showToast("🗑️ Removida");
}

function cancelarRemover() {
  idExcluir = null;
  fecharModal();
}

function fecharModal() {
  modal.classList.add("hidden");
}


// marcar como concluída
function toggleTask(id) {
  let t = lista.find(x => x.id === id);
  if (!t) return;

  t.feito = !t.feito;
  render();
}


// editar
function editar(id) {
  fecharEdicoes();

  let item = document.querySelector(`[data-id="${id}"]`);
  let t = lista.find(x => x.id === id);
  if (!item || !t) return;

  let div = document.createElement("div");
  div.className = "tarefa-edicao";

  div.innerHTML = `
    <input class="input-edicao" value="${escape(t.texto)}" maxlength="${MAX}">
    <button class="btn-acao btn-salvar" onclick="salvar(${id})">Salvar</button>
    <button class="btn-acao btn-cancelar" onclick="fecharEdicoes()">Cancelar</button>
  `;

  item.appendChild(div);
  div.querySelector("input").focus();
}

function salvar(id) {
  let item = document.querySelector(`[data-id="${id}"]`);
  let inputEdit = item.querySelector(".input-edicao");

  let novo = inputEdit.value.trim();
  let t = lista.find(x => x.id === id);

  if (novo === "") {
    showToast("⚠️ Não pode ficar vazio");
    inputEdit.focus();
    return;
  }

  if (novo === t.texto) {
    showToast("Nada mudou");
    fecharEdicoes();
    return;
  }

  t.texto = novo;

  fecharEdicoes();
  render();
  showToast("✏️ Atualizado");
}

function fecharEdicoes() {
  document.querySelectorAll(".tarefa-edicao").forEach(e => e.remove());
}


// filtros
function setFiltro(f) {
  filtro = f;

  filtrosBtn.forEach(b => {
    b.classList.toggle("ativo", b.dataset.filtro === f);
  });

  render();
}

function getListaFiltrada() {
  if (filtro === "pendentes") return lista.filter(t => !t.feito);
  if (filtro === "concluidas") return lista.filter(t => t.feito);
  return lista;
}


// renderização
const ordem = { alta: 1, media: 2, baixa: 3 };

function render() {
  ul.innerHTML = "";

  let dados = getListaFiltrada();
  dados.sort((a, b) => ordem[a.prioridade] - ordem[b.prioridade]);

  if (dados.length === 0) {
    vazio.classList.remove("hidden");
  } else {
    vazio.classList.add("hidden");
  }

  dados.forEach(t => {
    let li = document.createElement("li");
    li.className = "tarefa-item";
    li.dataset.id = t.id;
    li.dataset.prioridade = t.prioridade;

    if (t.feito) li.classList.add("concluida");

    const nomePrior = {
      alta: "Alta",
      media: "Média",
      baixa: "Baixa"
    };

    li.innerHTML = `
      <div class="tarefa-linha">
        <input type="checkbox" ${t.feito ? "checked" : ""}
          onchange="toggleTask(${t.id})">

        <span class="tarefa-texto">${escape(t.texto)}</span>

        <span class="badge-prioridade badge-${t.prioridade}">
          ${nomePrior[t.prioridade]}
        </span>

        <div class="tarefa-acoes">
          <button class="btn-acao editar" onclick="editar(${t.id})">✏️</button>
          <button class="btn-acao remover" onclick="pedirRemover(${t.id})">🗑️</button>
        </div>
      </div>
    `;

    ul.appendChild(li);
  });

  atualizarResumo();
}


// resumo
function atualizarResumo() {
  let total = lista.length;
  let feitas = lista.filter(t => t.feito).length;
  let pend = total - feitas;

  if (total === 0) {
    resumo.textContent = "Nenhuma tarefa ainda";
  } else {
    resumo.textContent = `${total} total • ${pend} pendente • ${feitas} feitas`;
  }
}


// contador
function updateCount() {
  let n = input.value.length;
  contador.textContent = `${n}/${MAX}`;

  if (n >= MAX * 0.8) {
    contador.classList.add("alerta");
  } else {
    contador.classList.remove("alerta");
  }
}


// toast
let tTimeout;

function showToast(msg) {
  clearTimeout(tTimeout);

  toast.textContent = msg;
  toast.classList.add("visivel");

  tTimeout = setTimeout(() => {
    toast.classList.remove("visivel");
  }, 2500);
}


// evitar html quebrado
function escape(txt) {
  let d = document.createElement("div");
  d.appendChild(document.createTextNode(txt));
  return d.innerHTML;
}


// eventos
btnAdd.addEventListener("click", addTask);

input.addEventListener("keydown", e => {
  if (e.key === "Enter") addTask();
});

input.addEventListener("input", updateCount);

btnOk.addEventListener("click", confirmarRemover);
btnCancel.addEventListener("click", cancelarRemover);

modal.addEventListener("click", e => {
  if (e.target === modal) cancelarRemover();
});

filtrosBtn.forEach(b => {
  b.addEventListener("click", () => setFiltro(b.dataset.filtro));
});


// inicial
render();
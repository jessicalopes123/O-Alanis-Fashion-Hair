const datasFixas = [
  { nome: "Ano Novo", data: "2025-01-01" },
  { nome: "Carnaval", data: "2025-03-04" },
  { nome: "Dia da Mulher", data: "2025-03-08" },
  { nome: "Páscoa", data: "2025-04-20" },
  { nome: "Dia das Mães", data: "2025-05-11" },
  { nome: "Dia dos Namorados", data: "2025-06-12" },
  { nome: "Dia dos Pais", data: "2025-08-10" },
  { nome: "Independência do Brasil", data: "2025-09-07" },
  { nome: "Dia das Crianças", data: "2025-10-12" },
  { nome: "Finados", data: "2025-11-02" },
  { nome: "Proclamação da República", data: "2025-11-15" },
  { nome: "Natal", data: "2025-12-25" },
];

function formatarData(dataStr) {
  const d = new Date(dataStr);
  return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
}

function exibirDatasFixas() {
  const lista = document.getElementById("datasFixas");
  datasFixas.forEach(evento => {
    const li = document.createElement("li");
    li.textContent = `${evento.nome} – ${formatarData(evento.data)}`;
    lista.appendChild(li);
  });
}

function salvarAniversario(nome, data) {
  const aniversarios = JSON.parse(localStorage.getItem("aniversarios")) || [];
  aniversarios.push({ nome, data });
  localStorage.setItem("aniversarios", JSON.stringify(aniversarios));
}

function carregarAniversarios() {
  const lista = document.getElementById("listaAniversarios");
  lista.innerHTML = "";
  const aniversarios = JSON.parse(localStorage.getItem("aniversarios")) || [];

  aniversarios.forEach(cliente => {
    const li = document.createElement("li");
    li.textContent = `${cliente.nome} – ${formatarData(cliente.data)}`;
    lista.appendChild(li);
  });
}

function mostrarNotificacao(msg) {
  const n = document.getElementById("notificacao");
  n.textContent = msg;
  n.style.display = "block";
}

function verificarAlertas() {
  const hoje = new Date();
  const diaHoje = hoje.getDate();
  const mesHoje = hoje.getMonth(); // 0 = janeiro

  // Notificações de datas comemorativas → 1 mês antes
  datasFixas.forEach(evento => {
    const dataEvento = new Date(evento.data);
    const avisoInicio = new Date(dataEvento);
    avisoInicio.setMonth(dataEvento.getMonth() - 1);

    if (hoje >= avisoInicio && hoje <= dataEvento) {
      mostrarNotificacao(`📣 Está chegando: ${evento.nome} em ${formatarData(evento.data)}!`);
    }
  });

  // Notificações de aniversário → só no dia
  const aniversarios = JSON.parse(localStorage.getItem("aniversarios")) || [];
  aniversarios.forEach(cliente => {
    const data = new Date(cliente.data);
    if (data.getDate() === diaHoje && data.getMonth() === mesHoje) {
      mostrarNotificacao(`🎂 Hoje é aniversário da cliente ${cliente.nome}!`);
    }
  });
}


// Eventos
document.getElementById("formAniversario").addEventListener("submit", (e) => {
  e.preventDefault();
  const nome = document.getElementById("nome").value.trim();
  const data = document.getElementById("data").value;
  if (nome && data) {
    salvarAniversario(nome, data);
    carregarAniversarios();
    document.getElementById("formAniversario").reset();
  }
});

// Inicialização
exibirDatasFixas();
carregarAniversarios();
verificarAlertas();


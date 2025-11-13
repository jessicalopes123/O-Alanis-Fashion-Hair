// Seletores dos elementos
const formFuncionario = document.getElementById('form-funcionario');
const listaFuncionarios = document.getElementById('lista-funcionarios');
const selectProfissional = document.getElementById('profissional');

const formAgenda = document.getElementById('form-agenda');
const listaAgendamentos = document.getElementById('lista-agendamentos');

// Dados armazenados
let funcionarios = JSON.parse(localStorage.getItem('funcionarios')) || [];
let agendamentos = JSON.parse(localStorage.getItem('agendamentos')) || [];

// Salvar dados no navegador
function salvarDados() {
    localStorage.setItem('funcionarios', JSON.stringify(funcionarios));
    localStorage.setItem('agendamentos', JSON.stringify(agendamentos));
}

// Renderizar funcionários
function renderizarFuncionarios() {
    listaFuncionarios.innerHTML = '';
    selectProfissional.innerHTML = `<option value="">Selecione o Profissional</option>`;

    funcionarios.forEach((nome, index) => {
        const li = document.createElement('li');
        li.textContent = nome;

        const btnExcluir = document.createElement('button');
        btnExcluir.textContent = '🗑️';
        btnExcluir.className = 'btn';
        btnExcluir.onclick = () => {
            // Remover funcionário e seus agendamentos
            funcionarios.splice(index, 1);
            agendamentos = agendamentos.filter(a => a.profissional !== nome);
            salvarDados();
            renderizarFuncionarios();
            renderizarAgendamentos();
        };

        li.appendChild(btnExcluir);
        listaFuncionarios.appendChild(li);

        const option = document.createElement('option');
        option.value = nome;
        option.textContent = nome;
        selectProfissional.appendChild(option);
    });
}

// Renderizar agendamentos
function renderizarAgendamentos() {
    listaAgendamentos.innerHTML = '';
    agendamentos.forEach((a, index) => {
        const card = document.createElement('div');
        card.className = 'agendamento';
        card.innerHTML = `
            <p><strong>Cliente:</strong> ${a.cliente}</p>
            <p><strong>Serviço:</strong> ${a.servico}</p>
            <p><strong>Data:</strong> ${a.data}</p>
            <p><strong>Hora:</strong> ${a.hora}</p>
            <p><strong>Profissional:</strong> ${a.profissional}</p>
        `;

        const btnExcluir = document.createElement('button');
        btnExcluir.textContent = '🗑️';
        btnExcluir.className = 'btn';
        btnExcluir.onclick = () => {
            agendamentos.splice(index, 1);
            salvarDados();
            renderizarAgendamentos();
        };

        card.appendChild(btnExcluir);
        listaAgendamentos.appendChild(card);
    });
}

// Evento para adicionar funcionário
formFuncionario.addEventListener('submit', (e) => {
    e.preventDefault();
    const nomeFuncionario = document.getElementById('nome-funcionario').value.trim();
    if (nomeFuncionario === '') return;

    funcionarios.push(nomeFuncionario);
    salvarDados();
    renderizarFuncionarios();
    formFuncionario.reset();
});

// Evento para adicionar agendamento
formAgenda.addEventListener('submit', (e) => {
    e.preventDefault();
    const novoAgendamento = {
        cliente: document.getElementById('cliente').value.trim(),
        servico: document.getElementById('servico').value.trim(),
        data: document.getElementById('data').value,
        hora: document.getElementById('hora').value,
        profissional: document.getElementById('profissional').value
    };
    if (!novoAgendamento.profissional) return;

    agendamentos.push(novoAgendamento);
    salvarDados();
    renderizarAgendamentos();
    formAgenda.reset();
});

// Inicializar na página
renderizarFuncionarios();
renderizarAgendamentos();

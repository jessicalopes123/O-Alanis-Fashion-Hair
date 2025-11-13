// 🔒 Proteção de acesso - Apenas dona (admin)
const usuario = JSON.parse(localStorage.getItem('usuarioLogado'));
if (!usuario || usuario.tipo !== "admin") {
    alert("Acesso negado!");
    window.location.href = "index.html";
}

// 🔗 Seletores Financeiro
const formFinanceiro = document.getElementById('formFinanceiro');
const tabelaEntradas = document.getElementById('tabelaEntradas');
const tabelaSaidas = document.getElementById('tabelaSaidas');
const totalEntrada = document.getElementById('totalEntrada');
const totalSaida = document.getElementById('totalSaida');
const saldo = document.getElementById('saldo');

// 🔗 Seletores Fiado
const formFiado = document.getElementById('formFiado');
const tabelaFiado = document.getElementById('tabelaFiado');

// 🔗 Dados salvos
let registros = JSON.parse(localStorage.getItem('financeiro')) || [];
let fiados = JSON.parse(localStorage.getItem('fiados')) || [];

// 🔥 Atualizar Tabelas de Entrada e Saída
function atualizarTabela() {
    tabelaEntradas.innerHTML = '';
    tabelaSaidas.innerHTML = '';

    let entrada = 0;
    let saida = 0;

    registros.forEach((item, index) => {
        const tr = document.createElement('tr');

        const valorFormatado = item.tipo === 'entrada'
            ? `<span class="entrada">+R$ ${item.valor.toFixed(2)}</span>`
            : `<span class="saida">-R$ ${item.valor.toFixed(2)}</span>`;

        if (item.tipo === 'entrada') {
            entrada += item.valor;
            tr.innerHTML = `
                <td>${item.data}</td>
                <td>${item.cliente}</td>
                <td>${item.descricao}</td>
                <td>${item.forma}</td>
                <td>${valorFormatado}</td>
                <td>
                    <button onclick="editar(${index})">Editar</button>
                    <button onclick="excluir(${index})">Excluir</button>
                </td>
            `;
            tabelaEntradas.appendChild(tr);

        } else if (item.tipo === 'saida') {
            saida += item.valor;
            tr.innerHTML = `
                <td>${item.data}</td>
                <td>${item.descricao}</td>
                <td>${valorFormatado}</td>
                <td>
                    <button onclick="editar(${index})">Editar</button>
                    <button onclick="excluir(${index})">Excluir</button>
                </td>
            `;
            tabelaSaidas.appendChild(tr);
        }
    });

    totalEntrada.innerText = `R$ ${entrada.toFixed(2)}`;
    totalSaida.innerText = `R$ ${saida.toFixed(2)}`;
    saldo.innerText = `R$ ${(entrada - saida).toFixed(2)}`;
}

// 🔥 Adicionar novo lançamento
formFinanceiro.addEventListener('submit', (e) => {
    e.preventDefault();

    const cliente = document.getElementById('cliente').value;
    const descricao = document.getElementById('descricao').value;
    const valor = parseFloat(document.getElementById('valor').value);
    const tipo = document.getElementById('tipo').value;
    const forma = document.getElementById('forma').value;
    const data = new Date().toLocaleDateString();

    registros.push({ cliente, descricao, valor, tipo, forma, data });
    salvar();
    formFinanceiro.reset();
});

// 🔥 Excluir lançamento
function excluir(index) {
    if (confirm("Deseja realmente excluir este registro?")) {
        registros.splice(index, 1);
        salvar();
    }
}

// 🔥 Editar lançamento
function editar(index) {
    const item = registros[index];
    const novoValor = parseFloat(prompt("Digite o novo valor:", item.valor));
    if (!isNaN(novoValor)) {
        item.valor = novoValor;
        salvar();
    }
}

// 🔥 Salvar dados financeiros
function salvar() {
    localStorage.setItem('financeiro', JSON.stringify(registros));
    atualizarTabela();
}

// 🔥 Funções do Fiado
function atualizarTabelaFiado() {
    tabelaFiado.innerHTML = '';
    fiados.forEach((item, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.data}</td>
            <td>${item.cliente}</td>
            <td>${item.descricao}</td>
            <td><span class="saida">R$ ${item.valor.toFixed(2)}</span></td>
            <td>
                <button onclick="darBaixa(${index})">Dar Baixa</button>
                <button onclick="editarFiado(${index})">Editar</button>
            </td>
        `;
        tabelaFiado.appendChild(tr);
    });
}

// 🔥 Adicionar fiado
formFiado.addEventListener('submit', (e) => {
    e.preventDefault();

    const cliente = document.getElementById('clienteFiado').value;
    const descricao = document.getElementById('descricaoFiado').value;
    const valor = parseFloat(document.getElementById('valorFiado').value);
    const data = new Date().toLocaleDateString();

    fiados.push({ cliente, descricao, valor, data });
    salvarFiado();
    formFiado.reset();
});

// 🔥 Dar baixa no fiado
function darBaixa(index) {
    if (confirm("Confirmar que a cliente pagou?")) {
        fiados.splice(index, 1);
        salvarFiado();
    }
}

// 🔥 Editar fiado
function editarFiado(index) {
    const item = fiados[index];
    const novoValor = parseFloat(prompt("Digite o novo valor:", item.valor));
    if (!isNaN(novoValor)) {
        item.valor = novoValor;
        salvarFiado();
    }
}

// 🔥 Salvar dados de fiado
function salvarFiado() {
    localStorage.setItem('fiados', JSON.stringify(fiados));
    atualizarTabelaFiado();
}

// 🔓 Logout
function sair() {
    localStorage.removeItem('usuarioLogado');
    window.location.href = "index.html";
}

// 🚀 Inicializar
atualizarTabela();
atualizarTabelaFiado();


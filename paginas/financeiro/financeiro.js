// script.js - versão robusta com event delegation
// Alanis Fashion Hair - financeiro + estoque + serviços
// Cole inteiro no seu script.js

document.addEventListener("DOMContentLoaded", () => {
  // --- Config usuários ---
  const USERS = {
    alanis: { name: "Jaqueline (Dona)", password: "1234", role: "dona", photo: "img/dona.jpg" },
    luiza:  { name: "Luiza", password: "1111", role: "func", photo: "img/maria.jpg" },
    daniele:    { name: "Daniele", password: "2222", role: "func", photo: "img/ana.jpg" },
    jessica:  { name: "jessica", password: "3333", role: "func", photo: "img/carla.jpg" }
  };

  // --- Safe getters ---
  const $ = id => document.getElementById(id) || null;
  const qs = sel => document.querySelector(sel) || null;

  // --- DOM refs (may be null depending on page) ---
  const loginSelect = $('user-select'), passwordInput = $('password'), loginBtn = $('login-btn'), loginError = $('login-error');
  const userNameEl = $('user-name'), userRoleEl = $('user-role'), userPhotoEl = $('user-photo'), logoutBtn = $('logout');
  const panelFin = $('panel-finance'), panelStock = $('panel-stock'), panelPayment = $('panel-payment');
  const svcForm = $('service-form'), svcDate = $('svc-date'), svcClient = $('svc-client'), svcDesc = $('svc-desc'), svcValue = $('svc-value'), svcQuality = $('svc-quality'), saveServiceBtn = $('save-service');
  const useProductSelect = $('use-product-select'), useProductQty = $('use-product-qty'), addUsedProductBtn = $('add-used-product'), usedProductsList = $('used-products-list');
  const myServicesTable = qs("#my-services-table tbody"), entriesTable = qs("#entries-table tbody"), stockTable = qs("#stock-table tbody");
  const summaryBoxes = $('summary-boxes'), stockForm = $('stock-form'), stockName = $('stock-name'), stockQty = $('stock-qty'), stockCost = $('stock-cost'), stockAddBtn = $('stock-add');
  const filterPeriod = $('filter-period'), filterEmployee = $('filter-employee');
  const addExpenseBtn = $('add-expense'), tabFinance = $('tab-finance'), tabStock = $('tab-stock');

  // --- Storage ---
  const KEY_ENTRIES = "afh_entries_v4", KEY_STOCK = "afh_stock_v4";
  let entries = [], stock = [], tempUsedProducts = [], currentUserKey = null;
  try { entries = JSON.parse(localStorage.getItem(KEY_ENTRIES) || "[]"); } catch(e){ entries = []; }
  try { stock = JSON.parse(localStorage.getItem(KEY_STOCK) || "[]"); } catch(e){ stock = []; }

  // --- Helpers ---
  const nowIso = () => new Date().toISOString().slice(0,10);
  const fmtDate = d => { if (!d) return ""; const dt = new Date(d); return `${String(dt.getDate()).padStart(2,'0')}/${String(dt.getMonth()+1).padStart(2,'0')}/${dt.getFullYear()}`; };
  const saveEntries = () => localStorage.setItem(KEY_ENTRIES, JSON.stringify(entries));
  const saveStock = () => localStorage.setItem(KEY_STOCK, JSON.stringify(stock));
  const escapeHtml = s => (""+(s||"")).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");

  // --- Login (index.html) ---
  if (loginBtn && loginSelect && passwordInput) {
    loginBtn.addEventListener('click', () => {
      const user = loginSelect.value, pass = passwordInput.value;
      if (!user) { if (loginError) loginError.textContent = "Selecione um usuário"; return; }
      if (!USERS[user]) { if (loginError) loginError.textContent = "Usuário inválido"; return; }
      if (USERS[user].password !== pass) { if (loginError) loginError.textContent = "Senha incorreta"; return; }
      sessionStorage.setItem("afh_user", user);
      window.location.href = "financeiro.html";
    });
  }
  
 // ======== Cadastro de Funcionárias (somente dona) =========
const btnAddFunc = document.getElementById('btn-add-func');
const nomeFunc = document.getElementById('nome-func');
const loginFunc = document.getElementById('login-func');
const senhaFunc = document.getElementById('senha-func');
const listaFunc = document.getElementById('lista-funcionarias');
const painelFuncionarias = document.getElementById('painel-funcionarias');

// carrega lista do localStorage
let funcionarios = JSON.parse(localStorage.getItem('funcionarias')) || [
  { nome: 'Luiza', login: 'Luiza', senha: '1111' },
  { nome: 'Daniele', login: 'Daniele', senha: '2222' },
  { nome: 'Jessica', login: 'Jessica', senha: '3333' }
];

// renderiza lista
function renderFuncionarias() {
  if (!listaFunc) return;
  listaFunc.innerHTML = '';
  funcionarios.forEach((f, i) => {
    const li = document.createElement('li');
    li.innerHTML = `
      ${f.nome} (${f.login})
      <button class="btn small danger" data-action="excluir-func" data-index="${i}">Excluir</button>
    `;
    listaFunc.appendChild(li);
  });
  localStorage.setItem('funcionarias', JSON.stringify(funcionarios));
}
// --- calcular total de pagamentos ---
function calcularTotalPagamentos() {
  const totalDiv = document.getElementById('total-funcionarias');
  if (!totalDiv) return;

  // Lê os serviços salvos corretamente
  let dadosFinanceiros = JSON.parse(localStorage.getItem('afh_entries_v4')) || [];
  let totais = {};
  

  // Soma 50% do valor de cada entrada feita por funcionária
  dadosFinanceiros.forEach(item => {
    if (item.type !== 'entrada' || item.employee === 'alanis') return; // ignora saídas e a dona
    const nomeFunc = item.employee;
    if (!totais[nomeFunc]) totais[nomeFunc] = 0;
    totais[nomeFunc] += item.value * 0.5;
  });

  // Exibe o resultado
  totalDiv.innerHTML = Object.keys(totais).length
    ? Object.entries(totais)
        .map(([nome, total]) => `<p><strong>${nome}</strong>: R$ ${total.toFixed(2)}</p>`)
        .join('')
    : '<p>Nenhum pagamento registrado ainda.</p>';
}



// adiciona nova funcionária
if (btnAddFunc) {
  btnAddFunc.addEventListener('click', () => {
    if (!nomeFunc.value || !loginFunc.value || !senhaFunc.value) {
      alert('Preencha todos os campos!');
      return;
    }
    funcionarios.push({
      nome: nomeFunc.value.trim(),
      login: loginFunc.value.trim(),
      senha: senhaFunc.value.trim()
    });
    renderFuncionarias();
    nomeFunc.value = '';
    loginFunc.value = '';
    senhaFunc.value = '';
  });
}

// excluir funcionária
document.addEventListener('click', (e) => {
  if (e.target.matches('[data-action="excluir-func"]')) {
    const index = parseInt(e.target.dataset.index);
    if (funcionarios[index].login === 'alanis') {
      alert('Não é possível excluir a dona!');
      return;
    }
    if (confirm('Excluir esta funcionária?')) {
      funcionarios.splice(index, 1);
      localStorage.setItem('funcionarias', JSON.stringify(funcionarios));
      renderFuncionarias();
    }
  }
});

// verificar permissões e exibir/esconder painel
function verificarPermissoes(usuarioLogado) {
  if (!painelFuncionarias) return;
  const avisoRestrito = document.createElement('div');
  avisoRestrito.classList.add('card', 'muted');
  avisoRestrito.innerHTML = "<p>🔒 Acesso restrito à dona.</p>";

  if (usuarioLogado === 'alanis'){
    calcularTotalPagamentos();
    painelFuncionarias.style.display = 'block';
    if (avisoRestrito.parentNode) avisoRestrito.remove();
  }else {
    painelFuncionarias.style.display = 'none';
    painelFuncionarias.insertAdjacentElement('afterend', avisoRestrito);
  }
}

// renderiza lista ao abrir
renderFuncionarias();



  // --- Dashboard init ---
  if (userNameEl) {
    const sess = sessionStorage.getItem("afh_user");
    if (!sess || !USERS[sess]) { window.location.href = "index.html"; return; }
    currentUserKey = sess;
    const user = USERS[currentUserKey];
    userNameEl.textContent = user.name;
    if (userRoleEl) userRoleEl.textContent = user.role === "dona" ? "Dona" : "Funcionária";
    if (userPhotoEl && user.photo) userPhotoEl.src = user.photo;
    if (userPhotoEl && user.photo) userPhotoEl.src = user.photo;

// chama função que controla painel da dona
verificarPermissoes(currentUserKey);
  
    // show/hide panels and tabs
    if (user.role === "dona") {
      panelFin && panelFin.classList.remove('hidden');
      panelStock && panelStock.classList.remove('hidden');
      tabFinance && tabFinance.classList.remove('hidden');
      tabStock && tabStock.classList.remove('hidden');
    } else {
      panelFin && panelFin.classList.add('hidden');
      panelStock && panelStock.classList.add('hidden');
      tabFinance && tabFinance.classList.add('hidden');
      tabStock && tabStock.classList.add('hidden');
    }

    if (filterEmployee) {
      filterEmployee.innerHTML = `<option value="all">Todas</option>`;
      Object.keys(USERS).forEach(k => filterEmployee.innerHTML += `<option value="${k}">${escapeHtml(USERS[k].name)}</option>`);
      filterEmployee.value = "all";
    }

    renderAll();
  }

  // --- Logout ---
  if (logoutBtn) logoutBtn.addEventListener('click', ()=>{ sessionStorage.removeItem("afh_user"); window.location.href = "login.html"; });

  // --- Tab behaviour (owner) ---
  if (tabFinance) tabFinance.addEventListener('click', ()=>{ if (panelFin) panelFin.classList.toggle('hidden'); if (panelStock) panelStock.classList.add('hidden'); });
  if (tabStock) tabStock.addEventListener('click', ()=>{ if (panelStock) panelStock.classList.toggle('hidden'); if (panelFin) panelFin.classList.add('hidden'); });

  // --- Rendering functions ---
  function renderStockSelect(){
    if (!useProductSelect) return;
    useProductSelect.innerHTML = `<option value="">— produto —</option>`;
    stock.forEach(p => useProductSelect.innerHTML += `<option value="${p.id}">${escapeHtml(p.name)} (qtd: ${p.qty})</option>`);
  }

  function renderStockTable(){
    if (!stockTable) return;
    stockTable.innerHTML = "";
    stock.forEach(p => {
      const tr = document.createElement('tr');
      tr.dataset.stockId = p.id;
      tr.innerHTML = `
        <td contenteditable="true" data-stockid="${p.id}" data-key="name">${escapeHtml(p.name)}</td>
        <td contenteditable="true" data-stockid="${p.id}" data-key="qty">${p.qty}</td>
        <td contenteditable="true" data-stockid="${p.id}" data-key="cost">R$ ${Number(p.cost).toFixed(2)}</td>
        <td><button class="btn" data-action="stock-delete" data-id="${p.id}">Excluir</button></td>`;
      stockTable.appendChild(tr);
    });
  }

  function renderMyServices(){
    if (!myServicesTable) return;
    myServicesTable.innerHTML = "";
    const userEntries = entries.filter(e => e.employee === currentUserKey).sort((a,b)=> new Date(b.date) - new Date(a.date));
    userEntries.forEach(e => {
      const fifty = (e.value * 0.5).toFixed(2);
      const prodText = (e.usedProducts || []).map(p=>`${p.name} x${p.qty}`).join(", ") || "-";
      const tr = document.createElement('tr');
      tr.dataset.entryId = e.id;
      tr.innerHTML = `
        <td contenteditable="true" data-id="${e.id}" data-key="date">${fmtDate(e.date)}</td>
        <td contenteditable="true" data-id="${e.id}" data-key="client">${escapeHtml(e.client)}</td>
        <td contenteditable="true" data-id="${e.id}" data-key="desc">${escapeHtml(e.desc)}</td>
        <td contenteditable="true" data-id="${e.id}" data-key="value">R$ ${Number(e.value).toFixed(2)}</td>
        <td>R$ ${fifty}</td>
        <td>${escapeHtml(prodText)}</td>
        <td><button class="btn" data-action="entry-delete" data-id="${e.id}">Excluir</button></td>`;
      myServicesTable.appendChild(tr);
    });
  }

  function renderEntriesTable(){
    if (!entriesTable) return;
    entriesTable.innerHTML = "";
    const period = filterPeriod ? filterPeriod.value : 'all';
    const empFilter = filterEmployee ? filterEmployee.value : 'all';
    const now = new Date();
    const filtered = entries.filter(en => {
      if (empFilter !== 'all' && en.employee !== empFilter) return false;
      if (period === 'today') return en.date === nowIso();
      if (period === 'week') { const d=new Date(en.date); return (now - d) <= (7*24*3600*1000); }
      if (period === 'month') { const d=new Date(en.date); return (now - d) <= (30*24*3600*1000); }
      if (period === 'year') { const d=new Date(en.date); return now.getFullYear() === d.getFullYear(); }
      return true;
    }).sort((a,b)=> new Date(b.date) - new Date(a.date));

    filtered.forEach(ent => {
      const prodText = (ent.usedProducts||[]).map(p=>`${p.name} x${p.qty}`).join(", ") || "-";
      const tr = document.createElement('tr');
      tr.dataset.entryId = ent.id;
      tr.innerHTML = `
        <td contenteditable="true" data-id="${ent.id}" data-key="date">${fmtDate(ent.date)}</td>
        <td contenteditable="true" data-id="${ent.id}" data-key="desc">${escapeHtml(ent.desc)}<div class="muted small">(${escapeHtml(ent.client)})</div></td>
        <td contenteditable="true" data-id="${ent.id}" data-key="type">${escapeHtml(ent.type || 'entrada')}</td>
        <td contenteditable="true" data-id="${ent.id}" data-key="value">R$ ${Number(ent.value).toFixed(2)}</td>
        <td contenteditable="true" data-id="${ent.id}" data-key="employee">${escapeHtml(USERS[ent.employee]?.name || ent.employee)}</td>
        <td contenteditable="true" data-id="${ent.id}" data-key="quality">${escapeHtml(ent.quality || 'neutro')}</td>
        <td>${escapeHtml(prodText)}</td>
        <td><button class="btn" data-action="entry-delete" data-id="${ent.id}">Excluir</button></td>`;
      entriesTable.appendChild(tr);
    });
  }

  function renderTempUsedProducts(){
    if (!usedProductsList) return;
    usedProductsList.innerHTML = "";
    tempUsedProducts.forEach((u, idx) => {
      const li = document.createElement('li');
      li.innerHTML = `${escapeHtml(u.name)} — qtd: ${u.qty} — custo R$ ${Number(u.cost).toFixed(2)} <button class="btn" data-action="used-remove" data-idx="${idx}">Remover</button>`;
      usedProductsList.appendChild(li);
    });
  }

  function updateSummary(){
    if (!summaryBoxes) return;
    const user = USERS[currentUserKey];
    if (!user || user.role !== 'dona') {
      summaryBoxes.innerHTML = "<div class='muted'>Resumo financeiro visível apenas para a dona.</div>";
      return;
    }
    const period = filterPeriod ? filterPeriod.value : 'all';
    const empFilter = filterEmployee ? filterEmployee.value : 'all';
    const now = new Date();
    let relevant = entries.slice();
    if (empFilter && empFilter !== 'all') relevant = relevant.filter(e => e.employee === empFilter);
    relevant = relevant.filter(en => {
      if (period === 'today') return en.date === nowIso();
      if (period === 'week') { const d=new Date(en.date); return (now - d) <= (7*24*3600*1000); }
      if (period === 'month') { const d=new Date(en.date); return (now - d) <= (30*24*3600*1000); }
      if (period === 'year') { const d=new Date(en.date); return now.getFullYear() === d.getFullYear(); }
      return true;
    });
    const entradas = relevant.filter(e => e.type === 'entrada').reduce((s,e) => s + Number(e.value||0), 0);
    const saidas = relevant.filter(e => e.type === 'saida').reduce((s,e) => s + Number(e.value||0), 0);
    const payroll = relevant.filter(r => r.type === 'entrada' && r.employee !== 'alanis').reduce((s,r) => s + (Number(r.value||0) * 0.5), 0);
    const saldo = entradas - saidas;
    summaryBoxes.innerHTML = `
      <div class="box"><strong>Entradas</strong><div>R$ ${entradas.toFixed(2)}</div></div>
      <div class="box"><strong>Saídas</strong><div>R$ ${saidas.toFixed(2)}</div></div>
      <div class="box"><strong>Pagamento 50%</strong><div>R$ ${payroll.toFixed(2)}</div></div>
      <div class="box"><strong>Saldo</strong><div style="color:${saldo>=0 ? 'lightgreen':'#ff6b6b'}">R$ ${saldo.toFixed(2)}</div></div>`;
  }

  // single function to rerender everything UI-related
  function renderAll(){
    renderStockSelect();
    renderStockTable();
    renderMyServices();
    renderEntriesTable();
    renderTempUsedProducts();
    updateSummary();
  }

  // --- Actions: attach to static buttons (if present) ---
  if (stockAddBtn) stockAddBtn.addEventListener('click', () => {
    const name = (stockName && stockName.value || '').trim();
    const qty = parseInt(stockQty && stockQty.value) || 0;
    const cost = parseFloat(stockCost && stockCost.value) || 0;
    if (!name) return alert('Nome do produto obrigatório');
    const existing = stock.find(s => s.name.toLowerCase() === name.toLowerCase());
    if (existing) { existing.qty = qty; existing.cost = cost; } else stock.push({ id: Date.now().toString(), name, qty, cost });
    saveStock(); if (stockForm) stockForm.reset(); renderAll();
  });

  if (addUsedProductBtn) addUsedProductBtn.addEventListener('click', () => {
    const prodId = useProductSelect && useProductSelect.value;
    const qty = parseInt(useProductQty && useProductQty.value) || 0;
    if (!prodId) return alert('Selecione um produto');
    if (qty <= 0) return alert('Qtd inválida');
    const prod = stock.find(s => s.id === prodId);
    if (!prod) return alert('Produto não encontrado');
    tempUsedProducts.push({ productId: prod.id, name: prod.name, qty, cost: prod.cost });
    if (useProductQty) useProductQty.value = '';
    renderTempUsedProducts();
  });

  if (saveServiceBtn) saveServiceBtn.addEventListener('click', () => {
    if (!currentUserKey) return alert('Usuário inválido');
    const date = (svcDate && svcDate.value) || nowIso();
    const client = (svcClient && svcClient.value.trim()) || 'Cliente';
    const desc = (svcDesc && svcDesc.value.trim()) || 'Serviço';
    const value = parseFloat(svcValue && svcValue.value) || 0;
    if (value <= 0) return alert('Informe valor válido');
    // deduct stock
    for (const used of tempUsedProducts) {
      const s = stock.find(x => x.id === used.productId);
      if (!s) return alert(`Produto ${used.name} não existe`);
      s.qty = s.qty - used.qty;
    }
    const entry = { id: Date.now().toString(), date, client, desc, value, quality: (svcQuality && svcQuality.value) || 'neutro', employee: currentUserKey, usedProducts: [...tempUsedProducts], type: 'entrada' };
    entries.push(entry); saveEntries(); saveStock();
    svcForm && svcForm.reset(); tempUsedProducts = [];
    renderAll();
    alert('Serviço registrado com sucesso!');
  });

  if (addExpenseBtn) addExpenseBtn.addEventListener('click', () => {
    const user = USERS[currentUserKey]; if (!user || user.role !== 'dona') return alert('Somente a dona pode registrar saídas');
    const desc = prompt('Descrição da saída:'); if (!desc) return;
    const val = parseFloat(prompt('Valor R$:')) || 0; if (!val) return alert('Valor inválido');
    const date = nowIso();
    entries.push({ id: Date.now().toString(), date, client: '-', desc, value: val, quality: 'neutro', employee: 'alanis', usedProducts: [], type: 'saida' });
    saveEntries(); renderAll();
  });

  // Filter handlers (if exist)
  if (filterPeriod) filterPeriod.addEventListener('change', () => { renderEntriesTable(); updateSummary(); });
  if (filterEmployee) filterEmployee.addEventListener('change', () => { renderEntriesTable(); updateSummary(); });

  // --- Event delegation for table buttons and contenteditable blur (more reliable) ---
  document.addEventListener('click', (ev) => {
    const btn = ev.target.closest('button[data-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-action');
    // stock delete
    if (action === 'stock-delete') {
      const id = btn.getAttribute('data-id');
      if (!confirm('Excluir produto do estoque?')) return;
      stock = stock.filter(s => s.id !== id); saveStock(); renderAll();
    }
    // remove used product from temp list
    if (action === 'used-remove') {
      const idx = parseInt(btn.getAttribute('data-idx'));
      if (!isNaN(idx)) { tempUsedProducts.splice(idx,1); renderTempUsedProducts(); }
    }
    // delete entry (both in entries table and myServices)
    if (action === 'entry-delete') {
      const id = btn.getAttribute('data-id');
      if (!confirm('Excluir este registro?')) return;
      const ent = entries.find(x => x.id === id);
      if (ent && ent.usedProducts) ent.usedProducts.forEach(u => { const s = stock.find(x => x.id === u.productId); if (s) s.qty = s.qty + Number(u.qty); });
      entries = entries.filter(x => x.id !== id); saveEntries(); saveStock(); renderAll();
    }
  });

  // handle blur events on contenteditable via delegation
  document.addEventListener('focusout', (ev) => {
    const el = ev.target;
    if (!el || !el.hasAttribute) return;
    if (!el.hasAttribute('contenteditable')) return;
    // read attributes
    const id = el.getAttribute('data-id') || el.getAttribute('data-stockid');
    const key = el.getAttribute('data-key');
    if (!id || !key) return;
    // if entry cell
    const ent = entries.find(x => x.id === id);
    if (ent) {
      let newVal = el.innerText.trim();
      if (key === 'value') { newVal = newVal.replace(/[R$\s]/g,'').replace(',','.'); ent.value = parseFloat(newVal) || 0; }
      else if (key === 'date') { const parts = newVal.split('/'); if (parts.length===3) ent.date = `${parts[2]}-${parts[1].padStart(2,'0')}-${parts[0].padStart(2,'0')}`; }
      else if (key === 'employee') { const found = Object.keys(USERS).find(k => USERS[k].name.toLowerCase() === newVal.toLowerCase()); ent.employee = found || ent.employee; }
      else ent[key] = newVal;
      saveEntries(); renderAll(); return;
    }
    // if stock cell
    const st = stock.find(s => s.id === id);
    if (st) {
      let newVal = el.innerText.trim();
      if (key === 'qty') newVal = parseInt(newVal) || 0;
      if (key === 'cost') newVal = newVal.replace(/[R$\s]/g,'').replace(',','.') || '0', newVal = parseFloat(newVal) || 0;
      if (key === 'name') st.name = newVal;
      if (key === 'qty') st.qty = newVal;
      if (key === 'cost') st.cost = newVal;
      saveStock(); renderAll(); return;
    }

  });

  // final initial render
  renderAll();

}); // DOMContentLoaded end

// ========== ÁREA FINANCEIRA EXCLUSIVA DA FUNCIONÁRIA ==========
document.addEventListener("DOMContentLoaded", () => {
  const user = sessionStorage.getItem("afh_user");
  if (!user || user === "alanis") return; // não mostra pra dona

  // Lê os lançamentos salvos no sistema principal
  const entries = JSON.parse(localStorage.getItem("afh_entries_v4")) || [];

  // Filtra apenas os registros da funcionária logada
  const servicosDaFunc = entries.filter(e => e.employee === user && e.type === "entrada");

  // Soma 50% de cada serviço
  const total = servicosDaFunc.reduce((sum, s) => sum + (parseFloat(s.value) || 0) * 0.5, 0);

  // Cria e insere o painel na tela
  const areaFunc = document.createElement("section");
  areaFunc.className = "painel-func card";
  areaFunc.style.marginTop = "20px";
  areaFunc.innerHTML = `
    <h3>💰 Seus Ganhos</h3>
    <p><strong>Total a Receber:</strong> R$ ${total.toFixed(2)}</p>
  `;

  const main = document.querySelector("main") || document.body;
  main.appendChild(areaFunc);
});

// BudgetTrack — Expense Tracker
const ICONS = {salary:'💼',food:'🍔',transport:'🚗',shopping:'🛒',bills:'📄',entertainment:'🎮',other:'📦'};
let transactions = JSON.parse(localStorage.getItem('budgettrack') || '[]');

function addTransaction() {
    const desc = document.getElementById('desc').value.trim();
    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value;
    const type = document.getElementById('type').value;
    if (!desc || isNaN(amount) || amount <= 0) return;
    transactions.unshift({id: Date.now(), desc, amount, category, type, date: new Date().toISOString()});
    save(); render();
    document.getElementById('desc').value = '';
    document.getElementById('amount').value = '';
}

function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    save(); render();
}

function save() { localStorage.setItem('budgettrack', JSON.stringify(transactions)); }

function render() {
    const filter = document.getElementById('filter-cat').value;
    const filtered = filter === 'all' ? transactions : transactions.filter(t => t.category === filter);
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    document.getElementById('balance').textContent = `$${(totalIncome - totalExpense).toFixed(2)}`;
    document.getElementById('balance').style.color = totalIncome - totalExpense >= 0 ? '#10b981' : '#ef4444';
    document.getElementById('income').textContent = `$${totalIncome.toFixed(2)}`;
    document.getElementById('expense').textContent = `$${totalExpense.toFixed(2)}`;
    document.getElementById('tx-count').textContent = `${filtered.length} transactions`;

    document.getElementById('transactions').innerHTML = filtered.map(t => {
        const sign = t.type === 'income' ? '+' : '-';
        const cls = t.type === 'income' ? 'positive' : 'negative';
        const date = new Date(t.date).toLocaleDateString();
        return `<div class="tx-item">
            <span class="tx-icon">${ICONS[t.category] || '📦'}</span>
            <div class="tx-info"><div class="tx-desc">${esc(t.desc)}</div><div class="tx-meta">${t.category} · ${date}</div></div>
            <span class="tx-amount ${cls}">${sign}$${t.amount.toFixed(2)}</span>
            <button class="tx-delete" onclick="deleteTransaction(${t.id})">✕</button>
        </div>`;
    }).join('') || '<div style="text-align:center;padding:32px;color:var(--text3)">No transactions yet</div>';
}

function exportCSV() {
    const header = 'Date,Description,Category,Type,Amount\n';
    const rows = transactions.map(t => `${new Date(t.date).toLocaleDateString()},${t.desc},${t.category},${t.type},${t.amount}`).join('\n');
    const blob = new Blob([header + rows], {type: 'text/csv'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'budget.csv'; a.click();
}

function esc(t) { const d = document.createElement('div'); d.textContent = t; return d.innerHTML; }
document.addEventListener('DOMContentLoaded', render);
document.getElementById('amount').addEventListener('keydown', e => { if (e.key === 'Enter') addTransaction(); });

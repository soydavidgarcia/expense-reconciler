// ============================================================================
// ANALYTICS MODULE — DEEP INTELLIGENCE ENGINE v2.0
// ============================================================================

// Chart instances registry
const charts = {};

// Filter State
let currentMonthFilter = 'all';
let currentWeekFilter = 'all';
let timeDataCache = {};

// Color Palette
const PALETTE = {
    income:   '#10b981',
    expense:  '#ef4444',
    primary:  '#6366f1',
    purple:   '#a855f7',
    pink:     '#ec4899',
    amber:    '#f59e0b',
    cyan:     '#06b6d4',
    blue:     '#3b82f6',
    orange:   '#f97316',
    green:    '#22c55e',
    slate:    '#475569',
};
const CATEGORY_COLORS = [
    PALETTE.primary, PALETTE.purple, PALETTE.pink,
    PALETTE.amber,   PALETTE.cyan,   PALETTE.blue,
    PALETTE.orange,  PALETTE.green,  PALETTE.slate,
    '#8b5cf6',
];

// ============================================================================
// INITIALIZATION
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {
    Chart.defaults.color = '#8b949e';
    Chart.defaults.font.family = '"Plus Jakarta Sans", sans-serif';

    const btnWorkspace = document.getElementById('view-workspace-btn');
    const btnAnalytics = document.getElementById('view-analytics-btn');
    const workspaceView = document.getElementById('workspace-view');
    const analyticsView = document.getElementById('analytics-view');

    if (btnWorkspace && btnAnalytics) {
        btnWorkspace.addEventListener('click', () => {
            btnWorkspace.classList.add('active');
            btnAnalytics.classList.remove('active');
            workspaceView.style.display = 'block';
            analyticsView.style.display = 'none';
        });

        btnAnalytics.addEventListener('click', () => {
            btnAnalytics.classList.add('active');
            btnWorkspace.classList.remove('active');
            workspaceView.style.display = 'none';
            analyticsView.style.display = 'flex';
            buildTimeCacheAndFilters();
            renderAnalytics();
        });
    }

    const monthSelect = document.getElementById('analytics-month-filter');
    const weekSelect  = document.getElementById('analytics-week-filter');

    if (monthSelect) {
        monthSelect.addEventListener('change', (e) => {
            currentMonthFilter = e.target.value;
            currentWeekFilter  = 'all';
            updateWeekFilterDropdown();
            renderAnalytics();
        });
    }
    if (weekSelect) {
        weekSelect.addEventListener('change', (e) => {
            currentWeekFilter = e.target.value;
            renderAnalytics();
        });
    }
});

// ============================================================================
// TIME FILTER LOGIC
// ============================================================================
function buildTimeCacheAndFilters() {
    if (!window.bankList || window.bankList.length === 0) return;
    const active = window.bankList.filter(b => b.status !== 'ignored');
    timeDataCache = {};

    active.forEach(item => {
        const parts = parseDateParts(item.date);
        if (!parts) return;
        const { day, month, year } = parts;
        const monthKey = `${String(month).padStart(2,'0')}/${year}`;
        const weekKey  = String(Math.ceil(day / 7));

        if (!timeDataCache[monthKey]) timeDataCache[monthKey] = { all: [], weeks: {} };
        if (!timeDataCache[monthKey].weeks[weekKey]) timeDataCache[monthKey].weeks[weekKey] = [];

        timeDataCache[monthKey].all.push(item);
        timeDataCache[monthKey].weeks[weekKey].push(item);
    });

    const monthSelect = document.getElementById('analytics-month-filter');
    if (!monthSelect) return;

    const sortedMonths = Object.keys(timeDataCache).sort((a, b) => {
        const [mA, yA] = a.split('/').map(Number);
        const [mB, yB] = b.split('/').map(Number);
        return (yB * 12 + mB) - (yA * 12 + mA);
    });

    const monthNames = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
    let opts = '<option value="all">Todos los tiempos</option>';
    sortedMonths.forEach(mKey => {
        const [m, y] = mKey.split('/');
        opts += `<option value="${mKey}">${monthNames[parseInt(m,10)-1]} ${y}</option>`;
    });

    if (!timeDataCache[currentMonthFilter] && currentMonthFilter !== 'all') currentMonthFilter = 'all';
    monthSelect.innerHTML = opts;
    monthSelect.value = currentMonthFilter;
    updateWeekFilterDropdown();
}

function updateWeekFilterDropdown() {
    const weekSelect = document.getElementById('analytics-week-filter');
    if (!weekSelect) return;

    if (currentMonthFilter === 'all') {
        weekSelect.innerHTML = '<option value="all">Todas</option>';
        weekSelect.disabled = true;
    } else {
        let opts = '<option value="all">Todo el mes</option>';
        const weeks = Object.keys(timeDataCache[currentMonthFilter]?.weeks || {}).sort();
        weeks.forEach(w => { opts += `<option value="${w}">Semana ${w}</option>`; });
        if (!timeDataCache[currentMonthFilter]?.weeks[currentWeekFilter] && currentWeekFilter !== 'all') {
            currentWeekFilter = 'all';
        }
        weekSelect.innerHTML = opts;
        weekSelect.value = currentWeekFilter;
        weekSelect.disabled = false;
    }
}

function getFilteredData() {
    if (currentMonthFilter === 'all') {
        return window.bankList ? window.bankList.filter(b => b.status !== 'ignored') : [];
    }
    const monthData = timeDataCache[currentMonthFilter];
    if (!monthData) return [];
    if (currentWeekFilter === 'all') return monthData.all;
    return monthData.weeks[currentWeekFilter] || [];
}

// ============================================================================
// MAIN RENDER ENGINE
// ============================================================================
function renderAnalytics() {
    buildTimeCacheAndFilters();
    const data = getFilteredData();
    const allActive = window.bankList ? window.bankList.filter(b => b.status !== 'ignored') : [];

    if (!data || data.length === 0) {
        resetAnalyticsUI();
        return;
    }

    calculateKPIs(data);
    generateAIInsights(data);
    calculateInsightCards(data);
    renderFlowChart(data);
    renderDistributionChart(data);
    renderWeeklyHeatmapChart(data);
    renderFrequencyChart(data);
    renderMonthlyCompareChart(allActive);
    renderTopExpensesChart(data);
    renderPeriodicityChart(data);
    detectRecurringCharges(allActive);
    renderTopMerchants(data);
}

function resetAnalyticsUI() {
    const ids = ['kpi-incomes','kpi-expenses','kpi-balance','kpi-avg-ticket','kpi-ghost-total','kpi-frequency'];
    ids.forEach(id => { const el = document.getElementById(id); if(el) el.textContent = '$0.00'; });
    document.getElementById('kpi-frequency').textContent = '0/dia';
    document.getElementById('kpi-savings-rate').textContent = 'Ahorro: 0%';
    document.getElementById('kpi-median-ticket').textContent = 'Mediana: $0.00';
    document.getElementById('kpi-active-days').textContent = '0 dias activos';
    document.getElementById('kpi-ghost-count').textContent = '0 tx <$150';
    document.getElementById('kpi-incomes-count').textContent = '0 movimientos';
    document.getElementById('kpi-expenses-count').textContent = '0 movimientos';
    Object.values(charts).forEach(c => { try { c.destroy(); } catch(e){} });
    Object.keys(charts).forEach(k => delete charts[k]);

    const aiContainer = document.getElementById('ai-insights-container');
    if (aiContainer) {
        aiContainer.innerHTML = '<div class="ai-insight-chip"><i class="fa-solid fa-circle-info"></i><span>Carga tus estados de cuenta para ver insights automaticos</span></div>';
    }
    const tb1 = document.getElementById('recurring-tbody');
    const tb2 = document.getElementById('top-merchants-tbody');
    const noData = '<tr><td colspan="3" style="text-align:center;color:var(--text-muted);padding:1rem;">Sin datos.</td></tr>';
    if (tb1) tb1.innerHTML = noData;
    if (tb2) tb2.innerHTML = noData;
}

// ============================================================================
// UTILITY
// ============================================================================
function parseDateParts(dateStr) {
    if (!dateStr) return null;
    let parts = [];
    if (dateStr.includes('/')) parts = dateStr.split('/');
    else if (dateStr.includes('-')) {
        const p = dateStr.split('-');
        if (p.length === 3) parts = [p[2], p[1], p[0]];
    }
    if (parts.length !== 3) return null;
    const day   = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const year  = parseInt(parts[2], 10);
    if (isNaN(day) || isNaN(month) || isNaN(year)) return null;
    return { day, month, year };
}

function toJSDate(dateStr) {
    const p = parseDateParts(dateStr);
    if (!p) return null;
    return new Date(p.year, p.month - 1, p.day);
}

function formatCurrency(val) {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(val || 0);
}

function getMedian(arr) {
    if (!arr.length) return 0;
    const sorted = [...arr].sort((a,b) => a-b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid-1]+sorted[mid])/2;
}

function destroyChart(key) {
    if (charts[key]) { try { charts[key].destroy(); } catch(e){} delete charts[key]; }
}

// ============================================================================
// 1. KPIs
// ============================================================================
function calculateKPIs(data) {
    let incomes = 0, expenses = 0, incomeCount = 0, expenseCount = 0;
    let ghostCount = 0, ghostTotal = 0;
    const expenseAmts = [];
    const activeDays = new Set();

    data.forEach(item => {
        const p = parseDateParts(item.date);
        if (p) activeDays.add(`${p.day}-${p.month}-${p.year}`);

        if (item.amount > 0) {
            incomes += item.amount;
            incomeCount++;
        } else {
            const amt = Math.abs(item.amount);
            expenses += amt;
            expenseCount++;
            expenseAmts.push(amt);
            if (amt < 150) { ghostCount++; ghostTotal += amt; }
        }
    });

    const balance    = incomes - expenses;
    const avgTicket  = expenseCount > 0 ? expenses / expenseCount : 0;
    const medianTicket = getMedian(expenseAmts);
    const savingsRate  = incomes > 0 ? ((balance / incomes) * 100) : 0;
    const daysActive   = activeDays.size;
    const txPerDay     = daysActive > 0 ? (data.length / daysActive).toFixed(1) : 0;

    document.getElementById('kpi-incomes').textContent       = formatCurrency(incomes);
    document.getElementById('kpi-expenses').textContent      = formatCurrency(expenses);
    document.getElementById('kpi-balance').textContent       = formatCurrency(balance);
    document.getElementById('kpi-avg-ticket').textContent    = formatCurrency(avgTicket);
    document.getElementById('kpi-ghost-total').textContent   = formatCurrency(ghostTotal);
    document.getElementById('kpi-frequency').textContent     = `${txPerDay}/dia`;
    document.getElementById('kpi-savings-rate').textContent  = `Ahorro: ${savingsRate.toFixed(1)}%`;
    document.getElementById('kpi-median-ticket').textContent = `Mediana: ${formatCurrency(medianTicket)}`;
    document.getElementById('kpi-active-days').textContent   = `${daysActive} dias activos`;
    document.getElementById('kpi-ghost-count').textContent   = `${ghostCount} tx <$150`;
    document.getElementById('kpi-incomes-count').textContent = `${incomeCount} movimientos`;
    document.getElementById('kpi-expenses-count').textContent= `${expenseCount} movimientos`;

    const balEl = document.getElementById('kpi-balance');
    balEl.style.color = balance < 0 ? 'var(--danger)' : (balance > 0 ? 'var(--success)' : '');
}

// ============================================================================
// 2. AI INSIGHTS PANEL
// ============================================================================
function generateAIInsights(data) {
    const container = document.getElementById('ai-insights-container');
    if (!container) return;

    const expenses = data.filter(i => i.amount < 0);
    const incomes  = data.filter(i => i.amount > 0);
    const expAmts  = expenses.map(i => Math.abs(i.amount));
    const totalExp = expAmts.reduce((a,b)=>a+b,0);
    const totalInc = incomes.reduce((a,b)=>a+b.amount,0);
    const insights = [];

    if (expenses.length === 0) {
        container.innerHTML = '<div class="ai-insight-chip neutral"><i class="fa-solid fa-circle-info"></i><span>No hay egresos en el periodo seleccionado</span></div>';
        return;
    }

    // Savings insight
    const savingsRate = totalInc > 0 ? ((totalInc - totalExp) / totalInc * 100) : null;
    if (savingsRate !== null) {
        if (savingsRate >= 20) insights.push({ icon: 'fa-solid fa-face-smile', type: 'positive', text: `Excelente! Estas ahorrando el ${savingsRate.toFixed(1)}% de tus ingresos este periodo.` });
        else if (savingsRate >= 0) insights.push({ icon: 'fa-solid fa-face-meh', type: 'warning', text: `Tu tasa de ahorro es del ${savingsRate.toFixed(1)}%. Considera reducir gastos para mejorarla.` });
        else insights.push({ icon: 'fa-solid fa-face-sad-cry', type: 'danger', text: `Tus gastos superan tus ingresos en ${formatCurrency(Math.abs(totalInc - totalExp))}. Revisa tus finanzas.` });
    }

    // Day-of-week peak
    const dayMap = [0,0,0,0,0,0,0], dayCounts = [0,0,0,0,0,0,0];
    const dayNames = ['Domingo','Lunes','Martes','Miercoles','Jueves','Viernes','Sabado'];
    expenses.forEach(i => {
        const d = toJSDate(i.date);
        if (d) { dayMap[d.getDay()] += Math.abs(i.amount); dayCounts[d.getDay()]++; }
    });
    let peakDay = 0;
    for (let i=1; i<7; i++) if (dayMap[i] > dayMap[peakDay]) peakDay = i;
    if (dayCounts[peakDay] > 0) {
        insights.push({ icon: 'fa-solid fa-calendar-day', type: 'info', text: `El ${dayNames[peakDay]} es el dia que mas gastas (${formatCurrency(dayMap[peakDay])} acumulado).` });
    }

    // Ghost expenses
    const ghosts = expenses.filter(i => Math.abs(i.amount) < 150);
    if (ghosts.length > 5) {
        const ghostTotal = ghosts.reduce((a,i) => a + Math.abs(i.amount), 0);
        insights.push({ icon: 'fa-solid fa-ghost', type: 'warning', text: `Tienes ${ghosts.length} gastos hormiga que suman ${formatCurrency(ghostTotal)}. Podrias estar perdiendo dinero en pequenas compras.` });
    }

    // High single expense
    const maxExp = Math.max(...expAmts);
    if (maxExp > totalExp * 0.3 && expenses.length > 3) {
        insights.push({ icon: 'fa-solid fa-fire', type: 'danger', text: `Un solo gasto representa el ${((maxExp/totalExp)*100).toFixed(0)}% de tus egresos totales.` });
    }

    // Transaction frequency
    const activeDays = new Set(expenses.map(i => i.date)).size;
    const freq = activeDays > 0 ? expenses.length / activeDays : 0;
    if (freq > 3) {
        insights.push({ icon: 'fa-solid fa-bolt', type: 'info', text: `Alta frecuencia de compras: ${freq.toFixed(1)} transacciones por dia activo.` });
    }

    // Recurring potential
    const conceptMap = {};
    expenses.forEach(i => {
        const key = i.concept.split(' ')[0].toUpperCase();
        conceptMap[key] = (conceptMap[key] || 0) + 1;
    });
    const recurring = Object.entries(conceptMap).filter(([,v]) => v >= 3);
    if (recurring.length > 0) {
        insights.push({ icon: 'fa-solid fa-rotate', type: 'info', text: `Se detectaron ${recurring.length} posibles suscripcion(es) o cobros recurrentes.` });
    }

    const typeClass = { positive: 'success', warning: 'warning', danger: 'danger', info: 'info', neutral: '' };
    container.innerHTML = insights.map(ins => `
        <div class="ai-insight-chip ${typeClass[ins.type] || ''}">
            <i class="${ins.icon}"></i>
            <span>${ins.text}</span>
        </div>
    `).join('');
}

// ============================================================================
// 3. INSIGHT DETAIL CARDS
// ============================================================================
function calculateInsightCards(data) {
    const expenses = data.filter(i => i.amount < 0);

    // Max expense
    let maxExp = null;
    expenses.forEach(i => {
        if (!maxExp || Math.abs(i.amount) > Math.abs(maxExp.amount)) maxExp = i;
    });
    document.getElementById('insight-max-expense-concept').textContent = maxExp ? maxExp.concept : 'Sin datos';
    document.getElementById('insight-max-expense-amount').textContent  = maxExp ? formatCurrency(Math.abs(maxExp.amount)) : '$0.00';

    // Day of week peak
    const dayMap = {0:0,1:0,2:0,3:0,4:0,5:0,6:0};
    const dayCounts = {0:0,1:0,2:0,3:0,4:0,5:0,6:0};
    expenses.forEach(i => {
        const d = toJSDate(i.date);
        if (d) { dayMap[d.getDay()] += Math.abs(i.amount); dayCounts[d.getDay()]++; }
    });
    const dayNames = ['Domingo','Lunes','Martes','Miercoles','Jueves','Viernes','Sabado'];
    let maxDayIdx = -1, maxDayAvg = 0;
    for (let i=0; i<7; i++) {
        if (dayCounts[i] > 0) {
            const avg = dayMap[i] / dayCounts[i];
            if (avg > maxDayAvg) { maxDayAvg = avg; maxDayIdx = i; }
        }
    }
    document.getElementById('insight-max-day-name').textContent   = maxDayIdx >= 0 ? dayNames[maxDayIdx] : 'Sin datos';
    document.getElementById('insight-max-day-amount').textContent = maxDayIdx >= 0 ? `Promedio: ${formatCurrency(maxDayAvg)}` : 'Promedio: $0.00';

    // Ghost expenses
    const ghosts = expenses.filter(i => Math.abs(i.amount) < 150);
    const ghostTotal = ghosts.reduce((a,i) => a + Math.abs(i.amount), 0);
    document.getElementById('insight-ghost-count').textContent  = `${ghosts.length} transacciones`;
    document.getElementById('insight-ghost-amount').textContent = `${formatCurrency(ghostTotal)} fugados`;

    // Busiest week
    const weekMap = {};
    expenses.forEach(i => {
        const p = parseDateParts(i.date);
        if (!p) return;
        const wk = `Sem ${Math.ceil(p.day/7)} - ${String(p.month).padStart(2,'0')}/${p.year}`;
        weekMap[wk] = (weekMap[wk] || 0) + Math.abs(i.amount);
    });
    const maxWeek = Object.entries(weekMap).sort((a,b) => b[1]-a[1])[0];
    document.getElementById('insight-max-week-label').textContent  = maxWeek ? maxWeek[0] : 'Sin datos';
    document.getElementById('insight-max-week-amount').textContent = maxWeek ? formatCurrency(maxWeek[1]) : '$0.00';

    // Savings rate
    const totalInc = data.filter(i => i.amount > 0).reduce((a,i) => a+i.amount, 0);
    const totalExp = expenses.reduce((a,i) => a + Math.abs(i.amount), 0);
    const savingsRate = totalInc > 0 ? ((totalInc - totalExp) / totalInc * 100) : 0;
    document.getElementById('insight-savings-rate').textContent = `${savingsRate.toFixed(1)}%`;
    document.getElementById('insight-savings-desc').textContent = totalInc > 0 ? `${formatCurrency(totalInc - totalExp)} ahorrados` : 'vs total ingresos';

    // Daily average
    const activeDays = new Set(expenses.map(i => i.date)).size;
    const dailyAvg = activeDays > 0 ? totalExp / activeDays : 0;
    document.getElementById('insight-daily-avg').textContent  = formatCurrency(dailyAvg);
    document.getElementById('insight-daily-desc').textContent = `por dia activo (${activeDays} dias)`;
}

// ============================================================================
// 4. CHARTS
// ============================================================================

// --- 4.1 FLOW CHART ---
function renderFlowChart(data) {
    const ctx = document.getElementById('flowChart');
    if (!ctx) return;
    destroyChart('flow');

    const timeMap = {};
    data.forEach(item => {
        const p = parseDateParts(item.date);
        if (!p) return;
        let key, sortKey;
        if (currentMonthFilter !== 'all') {
            key     = `${String(p.day).padStart(2,'0')}/${String(p.month).padStart(2,'0')}`;
            sortKey = `${p.year}-${String(p.month).padStart(2,'0')}-${String(p.day).padStart(2,'0')}`;
        } else {
            key     = `${String(p.month).padStart(2,'0')}/${p.year}`;
            sortKey = `${p.year}-${String(p.month).padStart(2,'0')}`;
        }
        if (!timeMap[sortKey]) timeMap[sortKey] = { label: key, in: 0, out: 0 };
        if (item.amount > 0) timeMap[sortKey].in  += item.amount;
        else                 timeMap[sortKey].out += Math.abs(item.amount);
    });

    const sorted   = Object.keys(timeMap).sort();
    const labels   = sorted.map(k => timeMap[k].label);
    const dataIn   = sorted.map(k => timeMap[k].in);
    const dataOut  = sorted.map(k => timeMap[k].out);

    charts['flow'] = new Chart(ctx, {
        type: 'line',
        data: {
            labels,
            datasets: [
                { label: 'Ingresos', data: dataIn,  borderColor: PALETTE.income,   backgroundColor: 'rgba(16,185,129,0.1)',  borderWidth: 2.5, tension: 0.4, fill: true, pointRadius: 3, pointHoverRadius: 6 },
                { label: 'Egresos',  data: dataOut, borderColor: PALETTE.expense,  backgroundColor: 'rgba(239,68,68,0.1)',   borderWidth: 2.5, tension: 0.4, fill: true, pointRadius: 3, pointHoverRadius: 6 },
            ]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: { mode: 'index', intersect: false, callbacks: { label: ctx => `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}` } }
            },
            interaction: { mode: 'nearest', axis: 'x', intersect: false },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { callback: v => '$' + v } },
                x: { grid: { display: false } }
            }
        }
    });
}

// --- 4.2 DISTRIBUTION CHART (DONUT) ---
function renderDistributionChart(data) {
    const ctx = document.getElementById('distributionChart');
    if (!ctx) return;
    destroyChart('distribution');

    const conceptMap = {};
    let totalExp = 0;
    data.filter(i => i.amount < 0).forEach(i => {
        const amt = Math.abs(i.amount);
        conceptMap[i.concept] = (conceptMap[i.concept] || 0) + amt;
        totalExp += amt;
    });

    if (totalExp === 0) {
        charts['distribution'] = new Chart(ctx, {
            type: 'doughnut',
            data: { labels: ['Sin Gastos'], datasets: [{ data: [1], backgroundColor: ['#30363d'] }] },
            options: { responsive: true, maintainAspectRatio: false, plugins: { tooltip: { enabled: false } } }
        });
        return;
    }

    const sorted = Object.entries(conceptMap).sort((a,b) => b[1]-a[1]);
    const labels = [], values = [];
    let others = 0;
    sorted.forEach(([k,v], idx) => {
        if (idx < 8) { labels.push(k); values.push(v); }
        else others += v;
    });
    if (others > 0) { labels.push('Otros'); values.push(others); }

    charts['distribution'] = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels,
            datasets: [{ data: values, backgroundColor: CATEGORY_COLORS.slice(0, labels.length), borderWidth: 0, hoverOffset: 6 }]
        },
        options: {
            responsive: true, maintainAspectRatio: false, cutout: '68%',
            plugins: {
                legend: { position: 'right', labels: { color: '#c9d1d9', usePointStyle: true, boxWidth: 8, font: { size: 11 } } },
                tooltip: { callbacks: { label: ctx => `${ctx.label}: ${formatCurrency(ctx.parsed)} (${((ctx.parsed/totalExp)*100).toFixed(1)}%)` } }
            }
        }
    });
}

// --- 4.3 WEEKLY HEATMAP ---
function renderWeeklyHeatmapChart(data) {
    const ctx = document.getElementById('weeklyHeatmapChart');
    if (!ctx) return;
    destroyChart('heatmap');

    const dayMap = [0,0,0,0,0,0,0];
    data.filter(i => i.amount < 0).forEach(i => {
        const d = toJSDate(i.date);
        if (d) dayMap[d.getDay()] += Math.abs(i.amount);
    });

    const labels = ['Lun','Mar','Mie','Jue','Vie','Sab','Dom'];
    const values = [dayMap[1],dayMap[2],dayMap[3],dayMap[4],dayMap[5],dayMap[6],dayMap[0]];
    const maxVal = Math.max(...values, 1);
    const colors = values.map(v => {
        const intensity = v / maxVal;
        return `rgba(168,85,247,${0.2 + intensity * 0.8})`;
    });

    charts['heatmap'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [{ label: 'Gasto Acumulado', data: values, backgroundColor: colors, borderRadius: 6, borderWidth: 0 }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => formatCurrency(ctx.parsed.y) } } },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { callback: v => '$'+v } },
                x: { grid: { display: false } }
            }
        }
    });
}

// --- 4.4 FREQUENCY CHART ---
function renderFrequencyChart(data) {
    const ctx = document.getElementById('frequencyChart');
    if (!ctx) return;
    destroyChart('frequency');

    const dateMap = {};
    data.forEach(i => {
        const p = parseDateParts(i.date);
        if (!p) return;
        const key = i.date;
        if (!dateMap[key]) dateMap[key] = { sortKey: `${p.year}-${String(p.month).padStart(2,'0')}-${String(p.day).padStart(2,'0')}`, count: 0 };
        dateMap[key].count++;
    });

    const sorted = Object.entries(dateMap).sort((a,b) => a[1].sortKey.localeCompare(b[1].sortKey));
    const labels = sorted.map(([k]) => {
        const p = parseDateParts(k);
        return p ? `${p.day}/${String(p.month).padStart(2,'0')}` : k;
    });
    const counts = sorted.map(([,v]) => v.count);

    charts['frequency'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [{ label: 'Transacciones', data: counts, backgroundColor: 'rgba(99,102,241,0.7)', borderRadius: 4, borderWidth: 0 }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => `${ctx.parsed.y} transacciones` } } },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { stepSize: 1 } },
                x: { grid: { display: false }, ticks: { maxTicksLimit: 12, maxRotation: 45 } }
            }
        }
    });
}

// --- 4.5 MONTHLY COMPARISON ---
function renderMonthlyCompareChart(allData) {
    const ctx = document.getElementById('monthlyCompareChart');
    if (!ctx) return;
    destroyChart('monthly');

    const monthMap = {};
    allData.forEach(item => {
        const p = parseDateParts(item.date);
        if (!p) return;
        const key = `${p.year}-${String(p.month).padStart(2,'0')}`;
        const monthNames = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
        if (!monthMap[key]) monthMap[key] = { label: `${monthNames[p.month-1]} ${p.year}`, income: 0, expense: 0 };
        if (item.amount > 0) monthMap[key].income  += item.amount;
        else                 monthMap[key].expense += Math.abs(item.amount);
    });

    const sorted  = Object.keys(monthMap).sort();
    const labels  = sorted.map(k => monthMap[k].label);
    const income  = sorted.map(k => monthMap[k].income);
    const expense = sorted.map(k => monthMap[k].expense);

    charts['monthly'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [
                { label: 'Ingresos', data: income,  backgroundColor: 'rgba(16,185,129,0.7)', borderRadius: 4 },
                { label: 'Egresos',  data: expense, backgroundColor: 'rgba(239,68,68,0.7)',  borderRadius: 4 },
            ]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}` } } },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { callback: v => '$'+v } },
                x: { grid: { display: false } }
            }
        }
    });
}

// --- 4.6 TOP EXPENSES HORIZONTAL BAR ---
function renderTopExpensesChart(data) {
    const ctx = document.getElementById('topExpensesChart');
    if (!ctx) return;
    destroyChart('topExpenses');

    const expenses = data.filter(i => i.amount < 0)
        .sort((a,b) => Math.abs(a.amount) - Math.abs(b.amount))
        .slice(-10);

    const labels = expenses.map(i => {
        const words = i.concept.split(' ');
        return words.slice(0,3).join(' ') + (words.length > 3 ? '...' : '');
    });
    const values = expenses.map(i => Math.abs(i.amount));

    const maxVal = Math.max(...values, 1);
    const colors = values.map(v => {
        const intensity = v / maxVal;
        return `rgba(239,68,68,${0.3 + intensity * 0.7})`;
    });

    charts['topExpenses'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [{ label: 'Monto', data: values, backgroundColor: colors, borderRadius: 4, borderWidth: 0 }]
        },
        options: {
            indexAxis: 'y',
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => formatCurrency(ctx.parsed.x) } } },
            scales: {
                x: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { callback: v => '$'+v } },
                y: { grid: { display: false }, ticks: { font: { size: 11 } } }
            }
        }
    });
}

// --- 4.7 PERIODICITY CHART (Weekly Rolling Expenses) ---
function renderPeriodicityChart(data) {
    const ctx = document.getElementById('periodicityChart');
    if (!ctx) return;
    destroyChart('periodicity');

    // Group expenses by calendar week (ISO-style: year-weekNum)
    const weekMap = {};
    data.filter(i => i.amount < 0).forEach(i => {
        const p = parseDateParts(i.date);
        if (!p) return;
        const d = new Date(p.year, p.month-1, p.day);
        const startOfYear = new Date(p.year, 0, 1);
        const weekNum = Math.ceil(((d - startOfYear) / 86400000 + startOfYear.getDay() + 1) / 7);
        const key = `${p.year}-S${String(weekNum).padStart(2,'0')}`;
        if (!weekMap[key]) weekMap[key] = { label: `S${weekNum} ${p.year}`, total: 0, count: 0 };
        weekMap[key].total += Math.abs(i.amount);
        weekMap[key].count++;
    });

    const sorted = Object.keys(weekMap).sort();
    const labels = sorted.map(k => weekMap[k].label);
    const totals = sorted.map(k => weekMap[k].total);
    const counts = sorted.map(k => weekMap[k].count);

    charts['periodicity'] = new Chart(ctx, {
        type: 'line',
        data: {
            labels,
            datasets: [
                { label: 'Gasto Semanal', data: totals, borderColor: PALETTE.amber, backgroundColor: 'rgba(245,158,11,0.1)', borderWidth: 2.5, tension: 0.3, fill: true, yAxisID: 'y' },
                { label: 'Num Tx', data: counts, borderColor: PALETTE.cyan, backgroundColor: 'transparent', borderWidth: 1.5, tension: 0.3, borderDash: [4,4], pointRadius: 2, yAxisID: 'y2' }
            ]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top', labels: { color: '#c9d1d9', usePointStyle: true, boxWidth: 8, font: { size: 11 } } },
                tooltip: {
                    mode: 'index', intersect: false,
                    callbacks: { label: ctx => ctx.datasetIndex === 0 ? `Gasto: ${formatCurrency(ctx.parsed.y)}` : `Tx: ${ctx.parsed.y}` }
                }
            },
            scales: {
                y:  { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { callback: v => '$'+v }, position: 'left' },
                y2: { beginAtZero: true, grid: { display: false }, position: 'right', ticks: { stepSize: 1 } },
                x:  { grid: { display: false }, ticks: { maxTicksLimit: 10, maxRotation: 45 } }
            }
        }
    });
}

// ============================================================================
// 5. RECURRING CHARGES DETECTION
// ============================================================================
function detectRecurringCharges(data) {
    const tbody = document.getElementById('recurring-tbody');
    if (!tbody) return;

    const chargeMap = {};
    data.filter(i => i.amount < 0).forEach(item => {
        const amt = Math.abs(item.amount).toFixed(2);
        const baseConcept = item.concept.split(' ')[0].toUpperCase();
        const key = `${baseConcept}_${amt}`;
        if (!chargeMap[key]) chargeMap[key] = { concept: item.concept, amount: Math.abs(item.amount), occurrences: 0, months: new Set() };
        chargeMap[key].occurrences++;
        const p = parseDateParts(item.date);
        if (p) chargeMap[key].months.add(`${p.month}/${p.year}`);
        else chargeMap[key].months.add(item.date);
    });

    const recurring = Object.values(chargeMap).filter(ch => ch.months.size > 1 || ch.occurrences > 2);
    recurring.sort((a,b) => b.amount - a.amount);

    if (recurring.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" style="text-align:center;color:var(--text-muted);padding:1rem;">No se detectaron cargos recurrentes.</td></tr>`;
        return;
    }

    tbody.innerHTML = '';
    recurring.forEach(ch => {
        const tr = document.createElement('tr');
        const freqStr = ch.months.size > 1 ? `${ch.occurrences}x en ${ch.months.size} meses` : `${ch.occurrences} veces`;
        tr.innerHTML = `
            <td style="font-weight:500;"><i class="fa-solid fa-repeat" style="color:var(--primary);margin-right:8px;font-size:0.8rem;"></i>${ch.concept}</td>
            <td style="color:var(--danger);font-weight:600;">${formatCurrency(ch.amount)}</td>
            <td><span style="background:rgba(255,255,255,0.05);padding:4px 8px;border-radius:4px;font-size:0.8rem;color:var(--text-secondary);">${freqStr}</span></td>
        `;
        tbody.appendChild(tr);
    });
}

// ============================================================================
// 6. TOP MERCHANTS TABLE
// ============================================================================
function renderTopMerchants(data) {
    const tbody = document.getElementById('top-merchants-tbody');
    if (!tbody) return;

    const merchantMap = {};
    data.filter(i => i.amount < 0).forEach(i => {
        if (!merchantMap[i.concept]) merchantMap[i.concept] = { total: 0, count: 0 };
        merchantMap[i.concept].total += Math.abs(i.amount);
        merchantMap[i.concept].count++;
    });

    const sorted = Object.entries(merchantMap).sort((a,b) => b[1].total - a[1].total).slice(0, 15);

    if (sorted.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" style="text-align:center;color:var(--text-muted);padding:1rem;">Sin datos.</td></tr>`;
        return;
    }

    const maxTotal = sorted[0][1].total;
    tbody.innerHTML = '';
    sorted.forEach(([concept, data], idx) => {
        const tr = document.createElement('tr');
        const pct = ((data.total / maxTotal) * 100).toFixed(0);
        tr.innerHTML = `
            <td>
                <div style="display:flex;align-items:center;gap:8px;">
                    <span style="width:20px;height:20px;border-radius:50%;background:${CATEGORY_COLORS[idx % CATEGORY_COLORS.length]};display:inline-flex;align-items:center;justify-content:center;font-size:0.65rem;font-weight:700;color:#fff;flex-shrink:0;">${idx+1}</span>
                    <div>
                        <div style="font-weight:500;font-size:0.85rem;">${concept}</div>
                        <div style="height:3px;background:rgba(255,255,255,0.06);border-radius:2px;margin-top:3px;width:100%;max-width:160px;"><div style="height:100%;background:${CATEGORY_COLORS[idx % CATEGORY_COLORS.length]};border-radius:2px;width:${pct}%;"></div></div>
                    </div>
                </div>
            </td>
            <td style="color:var(--danger);font-weight:600;">${formatCurrency(data.total)}</td>
            <td><span style="background:rgba(255,255,255,0.05);padding:3px 8px;border-radius:4px;font-size:0.8rem;">${data.count}x</span></td>
        `;
        tbody.appendChild(tr);
    });
}

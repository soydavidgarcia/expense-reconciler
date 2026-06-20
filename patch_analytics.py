new_analytics = """            <!-- Analytics View -->
            <div id="analytics-view" style="display: none;">
                <section class="analytics-header">
                    <div>
                        <h2><i class="fa-solid fa-chart-line"></i> Inteligencia Financiera</h2>
                        <p>Analisis automatico y profundo de tus estados de cuenta bancarios.</p>
                    </div>
                    <div class="analytics-filters">
                        <div class="filter-group">
                            <label for="analytics-month-filter"><i class="fa-regular fa-calendar"></i> Periodo:</label>
                            <select id="analytics-month-filter" class="form-control">
                                <option value="all">Todos los tiempos</option>
                            </select>
                        </div>
                        <div class="filter-group">
                            <label for="analytics-week-filter"><i class="fa-solid fa-timeline"></i> Semana:</label>
                            <select id="analytics-week-filter" class="form-control" disabled>
                                <option value="all">Todas</option>
                            </select>
                        </div>
                    </div>
                </section>

                <!-- KPIs Row: 6 Core Metrics -->
                <section class="analytics-kpis">
                    <div class="kpi-card">
                        <div class="kpi-icon positive"><i class="fa-solid fa-arrow-trend-up"></i></div>
                        <div class="kpi-data">
                            <h3>Total Ingresos</h3>
                            <p id="kpi-incomes">$0.00</p>
                            <span class="kpi-sub" id="kpi-incomes-count">0 movimientos</span>
                        </div>
                    </div>
                    <div class="kpi-card">
                        <div class="kpi-icon negative"><i class="fa-solid fa-arrow-trend-down"></i></div>
                        <div class="kpi-data">
                            <h3>Total Egresos</h3>
                            <p id="kpi-expenses">$0.00</p>
                            <span class="kpi-sub" id="kpi-expenses-count">0 movimientos</span>
                        </div>
                    </div>
                    <div class="kpi-card">
                        <div class="kpi-icon balance"><i class="fa-solid fa-scale-unbalanced"></i></div>
                        <div class="kpi-data">
                            <h3>Balance Neto</h3>
                            <p id="kpi-balance">$0.00</p>
                            <span class="kpi-sub" id="kpi-savings-rate">Ahorro: 0%</span>
                        </div>
                    </div>
                    <div class="kpi-card">
                        <div class="kpi-icon neutral"><i class="fa-solid fa-receipt"></i></div>
                        <div class="kpi-data">
                            <h3>Ticket Promedio</h3>
                            <p id="kpi-avg-ticket">$0.00</p>
                            <span class="kpi-sub" id="kpi-median-ticket">Mediana: $0.00</span>
                        </div>
                    </div>
                    <div class="kpi-card kpi-purple">
                        <div class="kpi-icon purple"><i class="fa-solid fa-bolt"></i></div>
                        <div class="kpi-data">
                            <h3>Frecuencia</h3>
                            <p id="kpi-frequency">0/dia</p>
                            <span class="kpi-sub" id="kpi-active-days">0 dias activos</span>
                        </div>
                    </div>
                    <div class="kpi-card kpi-orange">
                        <div class="kpi-icon orange"><i class="fa-solid fa-bug"></i></div>
                        <div class="kpi-data">
                            <h3>Gastos Hormiga</h3>
                            <p id="kpi-ghost-total">$0.00</p>
                            <span class="kpi-sub" id="kpi-ghost-count">0 tx &lt;$150</span>
                        </div>
                    </div>
                </section>

                <!-- Smart AI Insights Panel -->
                <section class="ai-insights-panel">
                    <div class="ai-panel-header">
                        <i class="fa-solid fa-brain"></i>
                        <span>Insights Automaticos</span>
                        <span class="ai-badge">IA</span>
                    </div>
                    <div class="ai-insights-grid" id="ai-insights-container">
                        <div class="ai-insight-chip">
                            <i class="fa-solid fa-circle-info"></i>
                            <span>Carga tus estados de cuenta para ver insights automaticos</span>
                        </div>
                    </div>
                </section>

                <!-- Charts Row 1: Flow (wide) + Distribution -->
                <section class="analytics-charts-grid chart-row-main">
                    <div class="chart-card chart-wide">
                        <div class="chart-card-header">
                            <h3><i class="fa-solid fa-chart-area"></i> Flujo Financiero en el Tiempo</h3>
                            <div class="chart-legend-custom">
                                <span class="legend-dot" style="background:#10b981;"></span><span>Ingresos</span>
                                <span class="legend-dot" style="background:#ef4444;"></span><span>Egresos</span>
                            </div>
                        </div>
                        <div class="chart-container" style="height: 260px;">
                            <canvas id="flowChart"></canvas>
                        </div>
                    </div>
                    <div class="chart-card">
                        <div class="chart-card-header">
                            <h3><i class="fa-solid fa-chart-pie"></i> Distribucion de Egresos</h3>
                        </div>
                        <div class="chart-container" style="height: 260px;">
                            <canvas id="distributionChart"></canvas>
                        </div>
                    </div>
                </section>

                <!-- Charts Row 2: Heatmap + Frequency + Monthly Compare -->
                <section class="analytics-charts-grid chart-row-three">
                    <div class="chart-card">
                        <div class="chart-card-header">
                            <h3><i class="fa-solid fa-fire"></i> Gasto por Dia de Semana</h3>
                        </div>
                        <div class="chart-container" style="height: 220px;">
                            <canvas id="weeklyHeatmapChart"></canvas>
                        </div>
                    </div>
                    <div class="chart-card">
                        <div class="chart-card-header">
                            <h3><i class="fa-solid fa-wave-square"></i> Frecuencia de Transacciones</h3>
                        </div>
                        <div class="chart-container" style="height: 220px;">
                            <canvas id="frequencyChart"></canvas>
                        </div>
                    </div>
                    <div class="chart-card">
                        <div class="chart-card-header">
                            <h3><i class="fa-solid fa-chart-column"></i> Comparativa Mensual</h3>
                        </div>
                        <div class="chart-container" style="height: 220px;">
                            <canvas id="monthlyCompareChart"></canvas>
                        </div>
                    </div>
                </section>

                <!-- Charts Row 3: Top Expenses + Periodicity -->
                <section class="analytics-charts-grid chart-row-two">
                    <div class="chart-card">
                        <div class="chart-card-header">
                            <h3><i class="fa-solid fa-ranking-star"></i> Top 10 Gastos por Monto</h3>
                        </div>
                        <div class="chart-container" style="height: 300px;">
                            <canvas id="topExpensesChart"></canvas>
                        </div>
                    </div>
                    <div class="chart-card">
                        <div class="chart-card-header">
                            <h3><i class="fa-solid fa-timeline"></i> Periodicidad del Gasto (Acumulado Semanal)</h3>
                        </div>
                        <div class="chart-container" style="height: 300px;">
                            <canvas id="periodicityChart"></canvas>
                        </div>
                    </div>
                </section>

                <!-- Insight Detail Cards -->
                <section class="analytics-insights-row">
                    <div class="insight-detail-card danger">
                        <div class="idc-icon"><i class="fa-solid fa-triangle-exclamation"></i></div>
                        <div class="idc-body">
                            <span class="idc-label">Gasto Maximo</span>
                            <p id="insight-max-expense-concept" class="idc-title">Sin datos</p>
                            <p id="insight-max-expense-amount" class="idc-value">$0.00</p>
                        </div>
                    </div>
                    <div class="insight-detail-card purple">
                        <div class="idc-icon"><i class="fa-regular fa-calendar-days"></i></div>
                        <div class="idc-body">
                            <span class="idc-label">Dia de Mayor Consumo</span>
                            <p id="insight-max-day-name" class="idc-title">Sin datos</p>
                            <p id="insight-max-day-amount" class="idc-value">Promedio: $0.00</p>
                        </div>
                    </div>
                    <div class="insight-detail-card warning">
                        <div class="idc-icon"><i class="fa-solid fa-magnifying-glass-dollar"></i></div>
                        <div class="idc-body">
                            <span class="idc-label">Gastos Hormiga (&lt;$150)</span>
                            <p id="insight-ghost-count" class="idc-title">0 transacciones</p>
                            <p id="insight-ghost-amount" class="idc-value">$0.00 fugados</p>
                        </div>
                    </div>
                    <div class="insight-detail-card teal">
                        <div class="idc-icon"><i class="fa-solid fa-calendar-week"></i></div>
                        <div class="idc-body">
                            <span class="idc-label">Semana Mas Cara</span>
                            <p id="insight-max-week-label" class="idc-title">Sin datos</p>
                            <p id="insight-max-week-amount" class="idc-value">$0.00</p>
                        </div>
                    </div>
                    <div class="insight-detail-card blue">
                        <div class="idc-icon"><i class="fa-solid fa-percent"></i></div>
                        <div class="idc-body">
                            <span class="idc-label">Tasa de Ahorro</span>
                            <p id="insight-savings-rate" class="idc-title">0%</p>
                            <p id="insight-savings-desc" class="idc-value">vs total ingresos</p>
                        </div>
                    </div>
                    <div class="insight-detail-card green">
                        <div class="idc-icon"><i class="fa-solid fa-hand-holding-dollar"></i></div>
                        <div class="idc-body">
                            <span class="idc-label">Gasto Diario Promedio</span>
                            <p id="insight-daily-avg" class="idc-title">$0.00</p>
                            <p id="insight-daily-desc" class="idc-value">por dia activo</p>
                        </div>
                    </div>
                </section>

                <!-- Bottom: Recurring + Top Merchants -->
                <section class="analytics-bottom-grid">
                    <div class="card analytics-recurring">
                        <div class="card-header">
                            <h2><i class="fa-solid fa-rotate"></i> Cargos Recurrentes Detectados</h2>
                            <span class="badge">BETA</span>
                        </div>
                        <div class="card-body">
                            <div class="table-container">
                                <table class="recurring-table">
                                    <thead>
                                        <tr><th>Concepto</th><th>Monto</th><th>Frecuencia</th></tr>
                                    </thead>
                                    <tbody id="recurring-tbody">
                                        <tr><td colspan="3" style="text-align:center;color:var(--text-muted);padding:1rem;">No hay suficientes datos bancarios.</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                    <div class="card analytics-top-merchants">
                        <div class="card-header">
                            <h2><i class="fa-solid fa-store"></i> Top Comercios / Conceptos</h2>
                        </div>
                        <div class="card-body">
                            <div class="table-container">
                                <table class="recurring-table">
                                    <thead>
                                        <tr><th>Concepto</th><th>Total</th><th>Veces</th></tr>
                                    </thead>
                                    <tbody id="top-merchants-tbody">
                                        <tr><td colspan="3" style="text-align:center;color:var(--text-muted);padding:1rem;">Sin datos.</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </section>
            </div> <!-- End of analytics-view -->"""

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

start_marker = '            <!-- Analytics View -->'
end_marker = '            </div> <!-- End of analytics-view -->'

start_idx = content.find(start_marker)
end_idx = content.find(end_marker) + len(end_marker)

if start_idx == -1 or end_idx == -1:
    print('ERROR: Markers not found')
else:
    new_content = content[:start_idx] + new_analytics + content[end_idx:]
    with open('index.html', 'w', encoding='utf-8') as f:
        f.write(new_content)
    print(f'Done! New length: {len(new_content)} chars, {new_content.count(chr(10))} lines')

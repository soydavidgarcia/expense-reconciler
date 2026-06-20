with open('index.html', 'r', encoding='utf-8') as f:
    c = f.read()

canvases = ['flowChart', 'distributionChart', 'weeklyHeatmapChart', 'frequencyChart', 'monthlyCompareChart', 'topExpensesChart', 'periodicityChart']
for cv in canvases:
    status = "FOUND" if cv in c else "MISSING"
    print(f"Canvas {cv}: {status}")

kpis = ['kpi-incomes', 'kpi-expenses', 'kpi-balance', 'kpi-avg-ticket', 'kpi-ghost-total', 'kpi-frequency']
for k in kpis:
    status = "FOUND" if k in c else "MISSING"
    print(f"KPI {k}: {status}")

status = "FOUND" if "ai-insights-container" in c else "MISSING"
print(f"AI Panel: {status}")
status = "FOUND" if "top-merchants-tbody" in c else "MISSING"
print(f"Top merchants: {status}")
print(f"Total lines: {c.count(chr(10))}")

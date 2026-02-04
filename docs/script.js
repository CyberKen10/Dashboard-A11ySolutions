const datasetSources = {
    projects: 'sample_projects.csv',
    operations: 'sample_operations.csv'
};

const charts = {};
let currentData = [];
const inlineDatasets = {
    projects: `Project,Owner,Status,Priority,StartDate,EndDate,Budget,Spend,Progress,Risks,Tickets,Satisfaction,Region
Apollo CX,María López,En curso,Alta,2025-01-10,2025-06-30,250000,185000,72,3,18,86,Norteamérica
Lumen Analytics,Carlos Pérez,En curso,Media,2025-02-05,2025-09-15,180000,102000,48,2,9,82,Europa
Nova ERP,Lucía Torres,Planificación,Alta,2025-03-01,2025-12-15,320000,65000,22,4,25,78,Latinoamérica
Pulse Mobile,Diego García,En riesgo,Alta,2024-11-20,2025-05-30,210000,190000,68,6,34,69,Norteamérica
Orion AI,Valentina Ruiz,En curso,Media,2025-01-25,2025-08-20,275000,150000,55,3,12,88,Europa`,
    operations: `Project,Owner,Status,Priority,StartDate,EndDate,Budget,Spend,Progress,Risks,Tickets,Satisfaction,Region
Mesa de ayuda 24/7,Sofía Herrera,En curso,Alta,2025-01-01,2025-12-31,95000,52000,55,2,140,84,Norteamérica
Gestión de incidentes,Tomás Ibarra,En curso,Alta,2025-02-01,2025-12-31,120000,68000,60,4,210,79,Europa
Automatización NOC,Elena Bravo,Planificación,Media,2025-03-15,2025-11-30,88000,18000,22,3,65,82,Latinoamérica
Monitoreo Cloud,Ricardo León,En curso,Media,2025-01-20,2025-09-30,102000,47000,46,2,98,87,Europa
Renovación SLA,Laura Campos,Completado,Baja,2024-09-01,2025-02-28,45000,44000,100,1,30,90,Asia`
};

function splitCSVLine(line) {
    const result = [];
    let current = '';
    let insideQuotes = false;

    for (let i = 0; i < line.length; i += 1) {
        const char = line[i];
        if (char === '"') {
            insideQuotes = !insideQuotes;
            continue;
        }
        if (char === ',' && !insideQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current.trim());
    return result;
}

function parseCSV(text) {
    const lines = text.split('\n').filter((line) => line.trim() !== '');
    const headers = splitCSVLine(lines[0] || '');
    return lines.slice(1).map((line) => {
        const values = splitCSVLine(line);
        return headers.reduce((acc, header, index) => {
            acc[header] = values[index] ?? '';
            return acc;
        }, {});
    });
}

function formatCurrency(value) {
    return new Intl.NumberFormat('es-ES', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
    }).format(value || 0);
}

function formatPercent(value) {
    return `${Math.round(value || 0)}%`;
}

function parseNumber(value) {
    if (!value) return 0;
    return Number(String(value).replace(/[^0-9.-]+/g, '')) || 0;
}

function updateTimestamp() {
    const now = new Date();
    document.getElementById('lastUpdated').textContent = now.toLocaleString('es-ES');
}

function setStatus(message) {
    const status = document.getElementById('statusMessage');
    if (!status) return;
    if (!message) {
        status.classList.add('hidden');
        status.textContent = '';
        return;
    }
    status.textContent = message;
    status.classList.remove('hidden');
}

function renderKPIs(data) {
    const totalBudget = data.reduce((sum, row) => sum + parseNumber(row.Budget), 0);
    const totalSpend = data.reduce((sum, row) => sum + parseNumber(row.Spend), 0);
    const avgProgress = data.reduce((sum, row) => sum + parseNumber(row.Progress), 0) / (data.length || 1);
    const totalRisks = data.reduce((sum, row) => sum + parseNumber(row.Risks), 0);
    const totalTickets = data.reduce((sum, row) => sum + parseNumber(row.Tickets), 0);
    const avgSatisfaction = data.reduce((sum, row) => sum + parseNumber(row.Satisfaction), 0) / (data.length || 1);
    const regions = new Set(data.map((row) => row.Region).filter(Boolean));

    document.getElementById('kpiBudget').textContent = formatCurrency(totalBudget);
    document.getElementById('kpiSpend').textContent = `Gasto: ${formatCurrency(totalSpend)}`;
    document.getElementById('kpiProgress').textContent = formatPercent(avgProgress);
    document.getElementById('kpiProjects').textContent = `${data.length} iniciativas activas`;
    document.getElementById('kpiRisks').textContent = totalRisks.toString();
    document.getElementById('kpiTickets').textContent = `${totalTickets} tickets abiertos`;
    document.getElementById('kpiSatisfaction').textContent = formatPercent(avgSatisfaction);
    document.getElementById('kpiRegion').textContent = `${regions.size} regiones cubiertas`;
}

function destroyChart(chartKey) {
    if (charts[chartKey]) {
        charts[chartKey].destroy();
        delete charts[chartKey];
    }
}

function renderCharts(data) {
    if (!window.Chart) {
        setStatus('No se pudo cargar Chart.js. Se muestran los datos sin gráficos.');
        return;
    }

    const statusCounts = data.reduce((acc, row) => {
        const status = row.Status || 'Sin estado';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
    }, {});

    const projectLabels = data.map((row) => row.Project);
    const budgetValues = data.map((row) => parseNumber(row.Budget));
    const spendValues = data.map((row) => parseNumber(row.Spend));
    const progressValues = data.map((row) => parseNumber(row.Progress));
    const regionCounts = data.reduce((acc, row) => {
        const region = row.Region || 'Sin región';
        acc[region] = (acc[region] || 0) + parseNumber(row.Tickets);
        return acc;
    }, {});

    destroyChart('statusChart');
    charts.statusChart = new Chart(document.getElementById('statusChart'), {
        type: 'doughnut',
        data: {
            labels: Object.keys(statusCounts),
            datasets: [
                {
                    data: Object.values(statusCounts),
                    backgroundColor: ['#2563eb', '#0ea5e9', '#f59e0b', '#16a34a', '#ef4444']
                }
            ]
        },
        options: {
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });

    destroyChart('budgetChart');
    charts.budgetChart = new Chart(document.getElementById('budgetChart'), {
        type: 'bar',
        data: {
            labels: projectLabels,
            datasets: [
                {
                    label: 'Presupuesto',
                    data: budgetValues,
                    backgroundColor: '#2563eb'
                },
                {
                    label: 'Gasto',
                    data: spendValues,
                    backgroundColor: '#f59e0b'
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    ticks: {
                        callback: (value) => `$${value / 1000}k`
                    }
                }
            }
        }
    });

    destroyChart('progressChart');
    charts.progressChart = new Chart(document.getElementById('progressChart'), {
        type: 'line',
        data: {
            labels: projectLabels,
            datasets: [
                {
                    label: 'Avance (%)',
                    data: progressValues,
                    borderColor: '#16a34a',
                    backgroundColor: 'rgba(22, 163, 74, 0.2)',
                    tension: 0.4,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    max: 100
                }
            }
        }
    });

    destroyChart('regionChart');
    charts.regionChart = new Chart(document.getElementById('regionChart'), {
        type: 'bar',
        data: {
            labels: Object.keys(regionCounts),
            datasets: [
                {
                    label: 'Tickets',
                    data: Object.values(regionCounts),
                    backgroundColor: '#1e3a8a'
                }
            ]
        },
        options: {
            indexAxis: 'y',
            responsive: true
        }
    });
}

function renderTable(data) {
    const tableContainer = document.getElementById('table-container');
    if (!data.length) {
        tableContainer.innerHTML = '<p class="muted">No hay datos disponibles.</p>';
        return;
    }

    const headers = Object.keys(data[0]);
    const tableRows = data
        .map((row) => {
            const cells = headers.map((header) => `<td>${row[header]}</td>`).join('');
            return `<tr>${cells}</tr>`;
        })
        .join('');

    tableContainer.innerHTML = `
        <table>
            <thead>
                <tr>${headers.map((header) => `<th>${header}</th>`).join('')}</tr>
            </thead>
            <tbody>${tableRows}</tbody>
        </table>
    `;

    document.getElementById('rowCount').textContent = `${data.length} registros`;
}

function filterData(query) {
    if (!query) return currentData;
    const lowerQuery = query.toLowerCase();
    return currentData.filter((row) =>
        Object.values(row).some((value) =>
            String(value).toLowerCase().includes(lowerQuery)
        )
    );
}

function renderDashboard(data) {
    currentData = data;
    updateTimestamp();
    setStatus('');
    renderKPIs(data);
    renderCharts(data);
    renderTable(data);
}

function loadDataset(source) {
    const resolvedSource = new URL(source, window.location.href).toString();
    fetch(resolvedSource)
        .then((response) => response.ok ? response.text() : Promise.reject(response.status))
        .then((csv) => {
            const data = parseCSV(csv);
            renderDashboard(data);
        })
        .catch(() => {
            const fallback = inlineDatasets[datasetSelect.value] || '';
            if (fallback) {
                setStatus('No se pudo cargar el CSV remoto. Se muestran datos locales de respaldo.');
                const data = parseCSV(fallback);
                renderDashboard(data);
                return;
            }
            document.getElementById('table-container').innerHTML = '<p class="muted">Error al cargar los datos.</p>';
        });
}

const csvInput = document.getElementById('csvFile');
const uploadTrigger = document.getElementById('uploadTrigger');
const datasetSelect = document.getElementById('datasetSelect');
const searchInput = document.getElementById('searchInput');
const refreshButton = document.getElementById('refreshButton');

uploadTrigger.addEventListener('click', () => csvInput.click());

csvInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
        const data = parseCSV(evt.target.result);
        renderDashboard(data);
    };
    reader.readAsText(file);
});

datasetSelect.addEventListener('change', (event) => {
    const source = datasetSources[event.target.value];
    loadDataset(source);
});

searchInput.addEventListener('input', (event) => {
    const filtered = filterData(event.target.value);
    renderTable(filtered);
});

refreshButton.addEventListener('click', () => {
    const source = datasetSources[datasetSelect.value];
    loadDataset(source);
});

window.addEventListener('DOMContentLoaded', () => {
    setStatus('Cargando datos...');
    loadDataset(datasetSources.projects);
});

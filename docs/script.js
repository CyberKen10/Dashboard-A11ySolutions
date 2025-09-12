// Función para leer el archivo CSV y convertirlo en array de objetos
function parseCSV(text) {
    const lines = text.split('\n').filter(l => l.trim() !== '');
    const headers = lines[0].split(',');
    return lines.slice(1).map(line => {
        const values = line.split(',');
        let obj = {};
        headers.forEach((h, i) => obj[h.trim()] = values[i]?.trim() || '');
        return obj;
    });
}

// Mostrar tabla en HTML
function renderTable(data) {
    if (!data.length) return;
    let html = '<table><thead><tr>';
    Object.keys(data[0]).forEach(h => html += `<th>${h}</th>`);
    html += '</tr></thead><tbody>';
    data.forEach(row => {
        html += '<tr>';
        Object.values(row).forEach(v => html += `<td>${v}</td>`);
        html += '</tr>';
    });
    html += '</tbody></table>';
    document.getElementById('table-container').innerHTML = html;
}

// Ejemplo de gráfica: cuenta de registros por la primera columna
function renderChart(data) {
    if (!data.length) return;
    const labelKey = Object.keys(data[0])[0];
    const labels = data.map(row => row[labelKey]);
    const values = data.map(() => 1); // Un valor por registro
    const ctx = document.getElementById('chart').getContext('2d');
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: `Cantidad por ${labelKey}`,
                data: values,
                backgroundColor: '#2980b9',
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } }
        }
    });
}

// Convierte tiempo HH:MM:SS a horas decimales
function tiempoAHoras(tiempo) {
    if (!tiempo) return 0;
    const partes = tiempo.split(':');
    if (partes.length !== 3) return 0;
    const h = parseInt(partes[0], 10) || 0;
    const m = parseInt(partes[1], 10) || 0;
    const s = parseInt(partes[2], 10) || 0;
    return h + m/60 + s/3600;
}

// Agrupa tareas por responsable
function agruparPorResponsable(data) {
    const responsables = {};
    data.forEach(row => {
        const resp = row['Responsable'];
        if (!resp) return;
        if (!responsables[resp]) responsables[resp] = [];
        responsables[resp].push({
            tarea: row['Tarea'],
            tiempo: tiempoAHoras(row['Tiempo ']) // Ojo: columna puede tener espacio
        });
    });
    return responsables;
}

// Renderiza una gráfica por responsable
function renderGraficasPorResponsable(data) {
    const responsables = agruparPorResponsable(data);
    const container = document.getElementById('charts-container');
    container.innerHTML = '';
    Object.entries(responsables).forEach(([nombre, tareas], idx) => {
        const canvasId = `chart_${idx}`;
        container.innerHTML += `<h3>${nombre}</h3><canvas id="${canvasId}" height="200"></canvas>`;
        const ctx = document.getElementById(canvasId).getContext('2d');
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: tareas.map(t => t.tarea),
                datasets: [{
                    label: 'Horas dedicadas',
                    data: tareas.map(t => t.tiempo),
                    backgroundColor: '#27ae60',
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } }
            }
        });
    });
}

// Leer archivo CSV cargado
const csvInput = document.getElementById('csvFile');
csvInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(evt) {
        const text = evt.target.result;
        const data = parseCSV(text);
        renderTable(data);
        renderChart(data);
        renderGraficasPorResponsable(data);
    };
    reader.readAsText(file);
});

// Cargar datos automáticamente al abrir la página
window.addEventListener('DOMContentLoaded', () => {
    fetch('03. Metrics_CP - Plantilla para Folder de Proyectos.csv')
        .then(response => response.text())
        .then(csv => {
            const data = parseCSV(csv);
            renderTable(data);
            renderGraficasPorResponsable(data);
        })
        .catch(err => {
            document.getElementById('table-container').innerHTML = '<p>Error al cargar los datos.</p>';
        });
});

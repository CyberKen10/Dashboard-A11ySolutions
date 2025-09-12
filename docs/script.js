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
    };
    reader.readAsText(file);
});

// Cargar datos automáticamente al abrir la página
window.addEventListener('DOMContentLoaded', () => {
    fetch('datos_empresa.csv')
        .then(response => response.text())
        .then(csv => {
            const data = parseCSV(csv);
            renderTable(data);
            renderChart(data);
        })
        .catch(err => {
            document.getElementById('table-container').innerHTML = '<p>Error al cargar los datos.</p>';
        });
});

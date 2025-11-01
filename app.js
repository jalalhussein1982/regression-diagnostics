/**
 * Regression Diagnostics Explainer - Main Application Logic
 * Handles Pyodide initialization, data processing, and UI interactions
 */

// Global state
let pyodide = null;
let currentData = null;
let currentResults = null;
let sessionHistory = [];

// Constants
const MAX_ROWS = 50000;
const MOBILE_WIDTH = 768;

/**
 * Initialize application on page load
 */
document.addEventListener('DOMContentLoaded', async function() {
    // Check if mobile device
    checkMobileDevice();
    
    // Initialize Pyodide
    await initializePyodide();
    
    // Setup event listeners
    setupEventListeners();
    
    // Load session history
    loadSessionHistory();
});

/**
 * Check if device is mobile and show warning
 */
function checkMobileDevice() {
    const isMobile = window.innerWidth < MOBILE_WIDTH || 
                    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (isMobile) {
        document.getElementById('mobileWarning').classList.remove('hidden');
    }
}

/**
 * Close mobile warning banner
 */
function closeMobileWarning() {
    document.getElementById('mobileWarning').classList.add('hidden');
}

/**
 * Initialize Pyodide and load required packages
 */
async function initializePyodide() {
    const progressFill = document.getElementById('pyodideProgressFill');
    const progressText = document.getElementById('pyodideProgressText');
    const progressEstimate = document.getElementById('pyodideProgressEstimate');
    
    try {
        // Stage 1: Load Pyodide
        updateStageIcon('stage1Icon', 'loading');
        progressText.textContent = 'Loading Python runtime... 10%';
        progressFill.style.width = '10%';
        
        const startTime = Date.now();
        pyodide = await loadPyodide({
            indexURL: "https://cdn.jsdelivr.net/pyodide/v0.24.1/full/"
        });
        
        updateStageIcon('stage1Icon', 'complete');
        progressFill.style.width = '40%';
        progressText.textContent = 'Python runtime loaded... 40%';
        
        // Stage 2: Load packages
        updateStageIcon('stage2Icon', 'loading');
        progressText.textContent = 'Loading statistical libraries... 50%';
        progressEstimate.textContent = 'Installing pandas, statsmodels, scipy...';
        
        await pyodide.loadPackage(['pandas', 'numpy', 'statsmodels', 'scipy', 'matplotlib']);
        
        progressFill.style.width = '80%';
        progressText.textContent = 'Loading diagnostics module... 80%';
        
        // Load diagnostics.py
        const response = await fetch('diagnostics.py');
        const pythonCode = await response.text();
        await pyodide.runPythonAsync(pythonCode);
        
        updateStageIcon('stage2Icon', 'complete');
        
        // Stage 3: Ready
        updateStageIcon('stage3Icon', 'complete');
        progressFill.style.width = '100%';
        progressText.textContent = 'Ready! ✓';
        progressEstimate.textContent = `Loaded in ${Math.round((Date.now() - startTime) / 1000)} seconds`;
        
        // Show main app after brief delay
        setTimeout(() => {
            document.getElementById('loadingSection').style.display = 'none';
            document.getElementById('appSection').classList.remove('hidden');
        }, 1000);
        
    } catch (error) {
        console.error('Error loading Pyodide:', error);
        progressText.textContent = '❌ Error loading Python environment';
        progressEstimate.innerHTML = `
            <div style="color: #dc3545; margin-top: 10px;">
                Failed to load: ${error.message}<br>
                <button class="btn btn-secondary" onclick="location.reload()">Retry</button>
            </div>
        `;
    }
}

/**
 * Update stage icon status
 */
function updateStageIcon(elementId, status) {
    const icon = document.getElementById(elementId);
    if (status === 'loading') {
        icon.textContent = '⏳';
    } else if (status === 'complete') {
        icon.textContent = '✓';
        icon.style.color = '#28a745';
    }
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    const fileInput = document.getElementById('fileInput');
    const uploadZone = document.getElementById('uploadZone');
    
    // File input change
    fileInput.addEventListener('change', handleFileSelect);
    
    // Drag and drop
    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('drag-over');
    });
    
    uploadZone.addEventListener('dragleave', () => {
        uploadZone.classList.remove('drag-over');
    });
    
    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('drag-over');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFile(files[0]);
        }
    });
    
    // Click to upload
    uploadZone.addEventListener('click', () => {
        fileInput.click();
    });
}

/**
 * Handle file selection
 */
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        handleFile(file);
    }
}

/**
 * Process uploaded file
 */
async function handleFile(file) {
    const fileName = file.name;
    const fileExt = fileName.split('.').pop().toLowerCase();
    
    // Validate file type
    if (!['csv', 'xlsx', 'xls'].includes(fileExt)) {
        alert('Please upload a CSV or Excel file (.csv, .xlsx, .xls)');
        return;
    }
    
    try {
        // Show progress
        showComputationProgress('Reading file...');
        
        // Read file
        const arrayBuffer = await file.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        
        // Upload to Pyodide filesystem
        pyodide.FS.writeFile(fileName, uint8Array);
        
        // Parse file
        updateComputationProgress('Parsing data...');
        let parseCode;
        if (fileExt === 'csv') {
            parseCode = `
import pandas as pd
df = pd.read_csv('${fileName}')
df.to_json(orient='split')
            `;
        } else {
            parseCode = `
import pandas as pd
df = pd.read_excel('${fileName}')
df.to_json(orient='split')
            `;
        }
        
        const dataJson = await pyodide.runPythonAsync(parseCode);
        const data = JSON.parse(dataJson);
        
        // Check size limit
        if (data.index.length > MAX_ROWS) {
            hideComputationProgress();
            alert(`Dataset too large. Maximum ${MAX_ROWS.toLocaleString()} rows supported.\n\nYour file has ${data.index.length.toLocaleString()} rows.\n\nPlease subset your data externally and try again.`);
            return;
        }
        
        // Store data
        currentData = data;
        
        // Update UI
        document.getElementById('fileName').textContent = fileName;
        document.getElementById('dataShape').textContent = 
            `${data.index.length.toLocaleString()} rows × ${data.columns.length} columns`;
        document.getElementById('uploadZone').style.display = 'none';
        document.getElementById('dataInfo').classList.remove('hidden');
        document.getElementById('modelSection').classList.remove('hidden');
        
        // Populate variable dropdowns
        populateVariableSelects(data.columns);
        
        hideComputationProgress();
        
    } catch (error) {
        hideComputationProgress();
        console.error('Error processing file:', error);
        alert(`Error processing file: ${error.message}`);
    }
}

/**
 * Populate variable selection dropdowns
 */
function populateVariableSelects(columns) {
    const dependentSelect = document.getElementById('dependentVar');
    const independentSelect = document.getElementById('independentVars');
    
    // Clear existing options
    dependentSelect.innerHTML = '<option value="">-- Select Variable --</option>';
    independentSelect.innerHTML = '';
    
    // Add columns
    columns.forEach(col => {
        const option1 = document.createElement('option');
        option1.value = col;
        option1.textContent = col;
        dependentSelect.appendChild(option1);
        
        const option2 = document.createElement('option');
        option2.value = col;
        option2.textContent = col;
        independentSelect.appendChild(option2);
    });
}

/**
 * Clear uploaded data
 */
function clearData() {
    currentData = null;
    document.getElementById('uploadZone').style.display = 'block';
    document.getElementById('dataInfo').classList.add('hidden');
    document.getElementById('modelSection').classList.add('hidden');
    document.getElementById('resultsSection').classList.add('hidden');
    document.getElementById('fileInput').value = '';
}

/**
 * Run diagnostic tests
 */
async function runDiagnostics() {
    // Get model specification
    const dependentVar = document.getElementById('dependentVar').value;
    const independentVarsSelect = document.getElementById('independentVars');
    const independentVars = Array.from(independentVarsSelect.selectedOptions).map(opt => opt.value);
    const modelType = document.getElementById('modelType').value;
    
    // Validate selection
    if (!dependentVar) {
        alert('Please select a dependent variable');
        return;
    }
    if (independentVars.length === 0) {
        alert('Please select at least one independent variable');
        return;
    }
    if (independentVars.includes(dependentVar)) {
        alert('Dependent variable cannot be included in independent variables');
        return;
    }
    
    try {
        // Show progress
        showComputationProgress('Preparing data...');
        
        // Convert data to dict format for Python
        const dataDict = {};
        currentData.columns.forEach((col, idx) => {
            dataDict[col] = currentData.data.map(row => row[idx]);
        });
        
        // Run diagnostics in Python
        updateComputationProgress('Running VIF tests...');
        
        pyodide.globals.set('data_dict', pyodide.toPy(dataDict));
        pyodide.globals.set('dependent_var', dependentVar);
        pyodide.globals.set('independent_vars', pyodide.toPy(independentVars));
        pyodide.globals.set('model_type', modelType);
        
        updateComputationProgress('Testing heteroskedasticity...');
        
        const resultsJson = await pyodide.runPythonAsync(`
import json
result = run_full_diagnostics(data_dict, dependent_var, independent_vars, model_type)
json.dumps(result)
        `);
        
        updateComputationProgress('Generating plots...');
        
        const results = JSON.parse(resultsJson);
        
        if (results.status === 'error') {
            throw new Error(results.message);
        }
        
        // Store results
        currentResults = results.results;
        
        // Update session history
        addToSessionHistory(dependentVar, independentVars, modelType);
        
        // Check for p-hacking
        checkPHacking();
        
        // Display results
        displayResults(results.results);
        
        hideComputationProgress();
        
        // Scroll to results
        document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth' });
        
    } catch (error) {
        hideComputationProgress();
        console.error('Error running diagnostics:', error);
        alert(`Error running diagnostics: ${error.message}`);
    }
}

/**
 * Display diagnostic results
 */
function displayResults(results) {
    // Show results section
    document.getElementById('resultsSection').classList.remove('hidden');
    
    // Model summary
    displayModelSummary(results.model_summary);
    
    // Coefficients
    displayCoefficients(results.coefficients);
    
    // Diagnostics
    displayDiagnostics(results.diagnostics);
    
    // Plots
    displayPlots(results.plots);
    
    // Suggested corrections
    displayCorrections(results.diagnostics);
}

/**
 * Display model summary
 */
function displayModelSummary(summary) {
    const summaryDiv = document.getElementById('modelSummary');
    
    let html = '<div class="summary-grid">';
    html += `<div class="summary-item"><strong>Observations:</strong> ${summary.n_obs.toLocaleString()}</div>`;
    
    if (summary.r_squared !== null) {
        html += `<div class="summary-item"><strong>R²:</strong> ${summary.r_squared}</div>`;
        html += `<div class="summary-item"><strong>Adjusted R²:</strong> ${summary.adj_r_squared}</div>`;
        html += `<div class="summary-item"><strong>F-statistic:</strong> ${summary.f_statistic} (p = ${summary.f_pvalue})</div>`;
    }
    
    html += `<div class="summary-item"><strong>AIC:</strong> ${summary.aic}</div>`;
    html += `<div class="summary-item"><strong>BIC:</strong> ${summary.bic}</div>`;
    html += '</div>';
    
    summaryDiv.innerHTML = html;
}

/**
 * Display coefficients table
 */
function displayCoefficients(coefficients) {
    const tableDiv = document.getElementById('coefficientsTable');
    
    let html = '<table id="coeffTable"><thead><tr>';
    html += '<th>Variable</th><th>Coefficient</th><th>Std. Error</th><th>t-statistic</th><th>p-value</th><th>Significance</th>';
    html += '</tr></thead><tbody>';
    
    coefficients.forEach(coef => {
        const sigClass = coef.significant ? 'significant' : '';
        const sigMark = coef.significant ? '***' : '';
        html += `<tr class="${sigClass}">`;
        html += `<td>${coef.variable}</td>`;
        html += `<td>${coef.coefficient}</td>`;
        html += `<td>${coef.std_error}</td>`;
        html += `<td>${coef.t_statistic}</td>`;
        html += `<td>${coef.p_value} ${sigMark}</td>`;
        html += `<td>${coef.significant ? 'Yes' : 'No'}</td>`;
        html += '</tr>';
    });
    
    html += '</tbody></table>';
    html += '<p class="table-note">*** p < 0.05</p>';
    
    tableDiv.innerHTML = html;
}

/**
 * Display diagnostic test results
 */
function displayDiagnostics(diagnostics) {
    const testsDiv = document.getElementById('diagnosticTests');
    
    let html = '';
    
    const tests = [
        { key: 'vif', title: 'Multicollinearity (VIF)' },
        { key: 'heteroskedasticity', title: 'Heteroskedasticity' },
        { key: 'normality', title: 'Normality of Residuals' },
        { key: 'influential_obs', title: 'Influential Observations' },
        { key: 'autocorrelation', title: 'Autocorrelation' },
        { key: 'linearity', title: 'Linearity Assumption' }
    ];
    
    tests.forEach(test => {
        const result = diagnostics[test.key];
        html += createDiagnosticCard(test.title, result);
    });
    
    testsDiv.innerHTML = html;
}

/**
 * Create diagnostic card
 */
function createDiagnosticCard(title, result) {
    const statusIcons = {
        'pass': '<i class="fas fa-check-circle" style="color: #28a745;"></i>',
        'warning': '<i class="fas fa-exclamation-triangle" style="color: #ffc107;"></i>',
        'fail': '<i class="fas fa-times-circle" style="color: #dc3545;"></i>',
        'error': '<i class="fas fa-exclamation-circle" style="color: #6c757d;"></i>'
    };
    
    let html = `<div class="diagnostic-card diagnostic-${result.status}">`;
    html += `<div class="diagnostic-header">`;
    html += `<h4>${statusIcons[result.status]} ${title}</h4>`;
    html += `<span class="status-badge status-${result.status}">${result.status.toUpperCase()}</span>`;
    html += `</div>`;
    html += `<div class="diagnostic-body">`;
    html += `<p class="diagnostic-message">${result.message}</p>`;
    html += `<div class="diagnostic-details">`;
    html += `<p><strong>Impact:</strong> ${result.impact}</p>`;
    html += `<p><strong>Recommendation:</strong> ${result.recommendation}</p>`;
    html += `</div>`;
    
    // Add detailed info if available
    if (result.vif_scores) {
        html += `<details class="diagnostic-expand">`;
        html += `<summary>View VIF Scores</summary>`;
        html += `<table class="detail-table">`;
        html += `<thead><tr><th>Variable</th><th>VIF</th></tr></thead><tbody>`;
        result.vif_scores.forEach(item => {
            const rowClass = item.vif > 10 ? 'high-vif' : item.vif > 5 ? 'medium-vif' : '';
            html += `<tr class="${rowClass}"><td>${item.variable}</td><td>${item.vif}</td></tr>`;
        });
        html += `</tbody></table></details>`;
    }
    
    html += `</div></div>`;
    
    return html;
}

/**
 * Display diagnostic plots
 */
function displayPlots(plots) {
    const plotsDiv = document.getElementById('diagnosticPlots');
    
    const plotTitles = {
        'residuals_fitted': 'Residuals vs Fitted Values',
        'qq_plot': 'Normal Q-Q Plot',
        'scale_location': 'Scale-Location Plot',
        'cooks_distance': "Cook's Distance",
        'vif_chart': 'VIF Chart'
    };
    
    let html = '';
    Object.keys(plots).forEach(key => {
        html += `<div class="plot-container">`;
        html += `<h4>${plotTitles[key]}</h4>`;
        html += `<img src="${plots[key]}" alt="${plotTitles[key]}" class="diagnostic-plot">`;
        html += `</div>`;
    });
    
    plotsDiv.innerHTML = html;
}

/**
 * Display suggested corrections
 */
function displayCorrections(diagnostics) {
    const correctionsDiv = document.getElementById('correctionsList');
    
    let corrections = [];
    
    // Check each diagnostic for failures
    if (diagnostics.heteroskedasticity.status === 'fail') {
        corrections.push({
            title: 'Apply Robust Standard Errors',
            description: 'Use heteroskedasticity-consistent standard errors (HC3)',
            action: 'applyRobustSE'
        });
    }
    
    if (diagnostics.vif.status === 'fail') {
        corrections.push({
            title: 'Address Multicollinearity',
            description: 'Consider dropping highly correlated variables or creating composite indices',
            action: null
        });
    }
    
    if (corrections.length === 0) {
        correctionsDiv.innerHTML = '<p class="no-corrections">✓ No corrections needed. All diagnostic tests passed!</p>';
        return;
    }
    
    let html = '<div class="corrections-list">';
    corrections.forEach((correction, idx) => {
        html += `<div class="correction-item">`;
        html += `<div class="correction-header">`;
        html += `<span class="correction-number">${idx + 1}</span>`;
        html += `<div class="correction-info">`;
        html += `<h5>${correction.title}</h5>`;
        html += `<p>${correction.description}</p>`;
        html += `</div>`;
        html += `</div>`;
        if (correction.action) {
            html += `<button class="btn btn-small btn-primary" onclick="${correction.action}()">Apply Correction</button>`;
        }
        html += `</div>`;
    });
    html += '</div>';
    
    correctionsDiv.innerHTML = html;
}

/**
 * Apply robust standard errors
 */
async function applyRobustSE() {
    try {
        showComputationProgress('Applying robust standard errors...');
        
        const resultsJson = await pyodide.runPythonAsync(`
import json
result = apply_robust_standard_errors(data_dict, dependent_var, independent_vars, 'HC3')
json.dumps(result)
        `);
        
        const results = JSON.parse(resultsJson);
        
        if (results.status === 'error') {
            throw new Error(results.message);
        }
        
        // Update coefficients display
        displayCoefficients(results.coefficients);
        
        hideComputationProgress();
        
        alert('Robust standard errors (HC3) applied successfully!');
        
    } catch (error) {
        hideComputationProgress();
        console.error('Error applying robust SE:', error);
        alert(`Error: ${error.message}`);
    }
}

/**
 * Session history management
 */
function loadSessionHistory() {
    const stored = localStorage.getItem('sessionHistory');
    if (stored) {
        sessionHistory = JSON.parse(stored);
    }
}

function addToSessionHistory(depVar, indepVars, modelType) {
    sessionHistory.push({
        timestamp: new Date().toISOString(),
        dependent: depVar,
        independent: indepVars,
        modelType: modelType
    });
    localStorage.setItem('sessionHistory', JSON.stringify(sessionHistory));
}

function checkPHacking() {
    const warningDiv = document.getElementById('phackingWarning');
    const messageSpan = document.getElementById('phackingMessage');
    
    if (sessionHistory.length >= 5) {
        messageSpan.textContent = `You've run ${sessionHistory.length} models in this session. Specification searching can lead to false positives. Consider pre-registering your analysis plan.`;
        warningDiv.classList.remove('hidden');
    }
}

function exportSession() {
    const data = {
        timestamp: new Date().toISOString(),
        history: sessionHistory,
        lastResults: currentResults
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `session-history-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

/**
 * Download functions
 */
function downloadTable(type) {
    if (type === 'coefficients' && currentResults) {
        const csv = convertTableToCSV('coeffTable');
        downloadCSV(csv, 'regression-coefficients.csv');
    }
}

function convertTableToCSV(tableId) {
    const table = document.getElementById(tableId);
    let csv = [];
    
    // Header
    const headers = Array.from(table.querySelectorAll('thead th')).map(th => th.textContent);
    csv.push(headers.join(','));
    
    // Rows
    table.querySelectorAll('tbody tr').forEach(row => {
        const cells = Array.from(row.querySelectorAll('td')).map(td => {
            let text = td.textContent.trim();
            // Remove significance stars
            text = text.replace(/\*+/g, '').trim();
            // Quote if contains comma
            if (text.includes(',')) {
                text = `"${text}"`;
            }
            return text;
        });
        csv.push(cells.join(','));
    });
    
    return csv.join('\n');
}

function downloadCSV(csv, filename) {
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

function copyTable(type) {
    if (type === 'coefficients') {
        const csv = convertTableToCSV('coeffTable');
        navigator.clipboard.writeText(csv).then(() => {
            alert('Table copied to clipboard!');
        });
    }
}

function downloadReport() {
    if (!currentResults) return;
    
    // Generate HTML report
    let html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Regression Diagnostic Report</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 1200px; margin: 20px auto; padding: 20px; }
        h1 { color: #333; border-bottom: 3px solid #007bff; padding-bottom: 10px; }
        h2 { color: #555; margin-top: 30px; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
        th { background-color: #007bff; color: white; }
        .diagnostic-card { border: 1px solid #ddd; padding: 15px; margin: 15px 0; border-radius: 5px; }
        .diagnostic-pass { background-color: #d4edda; }
        .diagnostic-warning { background-color: #fff3cd; }
        .diagnostic-fail { background-color: #f8d7da; }
        .plot-container { margin: 20px 0; }
        .plot-container img { max-width: 100%; height: auto; }
    </style>
</head>
<body>
    <h1>Regression Diagnostic Report</h1>
    <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
    
    <h2>Model Summary</h2>
    <table>
        <tr><th>Statistic</th><th>Value</th></tr>
        <tr><td>Observations</td><td>${currentResults.model_summary.n_obs}</td></tr>
        ${currentResults.model_summary.r_squared !== null ? 
            `<tr><td>R²</td><td>${currentResults.model_summary.r_squared}</td></tr>
            <tr><td>Adjusted R²</td><td>${currentResults.model_summary.adj_r_squared}</td></tr>` : ''}
        <tr><td>AIC</td><td>${currentResults.model_summary.aic}</td></tr>
        <tr><td>BIC</td><td>${currentResults.model_summary.bic}</td></tr>
    </table>
    
    <h2>Coefficients</h2>
    ${document.getElementById('coefficientsTable').innerHTML}
    
    <h2>Diagnostic Tests</h2>
    `;
    
    // Add diagnostics
    Object.keys(currentResults.diagnostics).forEach(key => {
        const diag = currentResults.diagnostics[key];
        html += `
        <div class="diagnostic-card diagnostic-${diag.status}">
            <h3>${key.toUpperCase()}</h3>
            <p><strong>Status:</strong> ${diag.status}</p>
            <p><strong>Message:</strong> ${diag.message}</p>
            <p><strong>Impact:</strong> ${diag.impact}</p>
            <p><strong>Recommendation:</strong> ${diag.recommendation}</p>
        </div>
        `;
    });
    
    // Add plots
    html += '<h2>Diagnostic Plots</h2>';
    Object.keys(currentResults.plots).forEach(key => {
        html += `
        <div class="plot-container">
            <h3>${key.replace(/_/g, ' ').toUpperCase()}</h3>
            <img src="${currentResults.plots[key]}" alt="${key}">
        </div>
        `;
    });
    
    html += `
</body>
</html>
    `;
    
    // Download
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `diagnostic-report-${Date.now()}.html`;
    a.click();
    URL.revokeObjectURL(url);
}

/**
 * Progress indicator functions
 */
function showComputationProgress(message) {
    document.getElementById('computationProgress').classList.remove('hidden');
    updateComputationProgress(message);
}

function updateComputationProgress(message) {
    document.getElementById('computeProgressText').textContent = message;
}

function hideComputationProgress() {
    document.getElementById('computationProgress').classList.add('hidden');
}

/**
 * Close session and clear all data
 */
function closeSession() {
    if (confirm('Close session and delete all data?\n\nThis will:\n- Clear all uploaded data\n- Delete session history\n- Close this window\n\nThis action cannot be undone.')) {
        // Clear localStorage and sessionStorage
        localStorage.clear();
        sessionStorage.clear();
        
        // Clear global variables
        currentData = null;
        currentResults = null;
        sessionHistory = [];
        
        // Attempt to close window
        window.close();
        
        // If window.close() doesn't work (some browsers block it), redirect
        setTimeout(() => {
            document.body.innerHTML = `
                <div style="display: flex; justify-content: center; align-items: center; height: 100vh; flex-direction: column;">
                    <h1 style="color: #28a745;">✓ Session Closed</h1>
                    <p style="font-size: 18px;">All data has been deleted from your browser.</p>
                    <p>You can safely close this tab.</p>
                    <button onclick="location.reload()" style="padding: 10px 20px; font-size: 16px; margin-top: 20px;">
                        Start New Session
                    </button>
                </div>
            `;
        }, 100);
    }
}

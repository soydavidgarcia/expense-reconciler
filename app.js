// Global State
let expensesList = []; // Array of normalizer-cleaned expense objects
let bankList = [];     // Array of bank transaction objects

// Expose globals for analytics
window.bankList = bankList;
window.expensesList = expensesList;
let matchedPairs = []; // Array of { id, expenseId, bankId, type: 'auto'|'manual'|'rule', ruleId: null }
let rulesList = [];    // Array of { id, bankPattern, expPattern, category }

// Temp files holding raw data before mapping is validated
let tempExpensesRaw = [];
let tempBankRaw = [];
let tempExpHeaders = [];
let tempBankHeaders = [];
let tempExpMapping = { date: -1, concept: -1, amount: -1 };
let tempBankMapping = { date: -1, concept: -1, amount: -1 };

// Selections for Manual Linking
let selectedExpenseId = null;
let selectedBankId = null;
let isMultiSelectMode = false;
let selectedBankIds = new Set();
let activeGroupedExpenseId = null;
let ignoredSignatures = new Set();
let showIgnoredBank = false;
let showIgnoredDrawer = false;

// UI Filters
let filterExpText = "";
let filterExpStatus = "all";
let filterBankText = "";
let filterBankStatus = "all";
let activeMonthFilter = "all"; // 'all' or 'YYYY-MM'


// DOM Elements
const fileExpenses = document.getElementById('file-expenses');
const dropZoneExp = document.getElementById('drop-zone-expenses');
const dropZoneBank = document.getElementById('drop-zone-bank');
const infoExpenses = document.getElementById('info-expenses');
const infoBank = document.getElementById('info-bank');
const nameExpenses = document.getElementById('name-expenses');
const sizeExpenses = document.getElementById('size-expenses');
const nameBank = document.getElementById('name-bank');
const sizeBank = document.getElementById('size-bank');
const removeExpBtn = document.getElementById('remove-expenses-btn');
const removeBankBtn = document.getElementById('remove-bank-btn');

const stepMapping = document.getElementById('step-mapping');
const stepResults = document.getElementById('step-results');
const bankTypeSelect = document.getElementById('bank-type');

const tabMapExpenses = document.getElementById('tab-map-expenses');
const tabMapBank = document.getElementById('tab-map-bank');
const mapContentExpenses = document.getElementById('map-content-expenses');
const mapContentBank = document.getElementById('map-content-bank');
const btnApplyMapping = document.getElementById('btn-apply-mapping');

// Mapping Dropdowns
const mapExpDate = document.getElementById('map-exp-date');
const mapExpConcept = document.getElementById('map-exp-concept');
const mapExpAmount = document.getElementById('map-exp-amount');

const mapBankDate = document.getElementById('map-bank-date');
const mapBankConcept = document.getElementById('map-bank-concept');
const mapBankAmount = document.getElementById('map-bank-amount');

// Reconciliation UI
const statMatchedCount = document.getElementById('stat-matched-count');
const statUnmatchedExp = document.getElementById('stat-unmatched-exp');
const statUnmatchedBank = document.getElementById('stat-unmatched-bank');
const statReconciledPct = document.getElementById('stat-reconciled-pct');

const listExpensesReco = document.getElementById('list-expenses-reco');
const listBankReco = document.getElementById('list-bank-reco');
const badgeExpensesCount = document.getElementById('badge-expenses-count');
const badgeBankCount = document.getElementById('badge-bank-count');

const filterExpSearchEl = document.getElementById('filter-expenses-search');
const filterExpStatusEl = document.getElementById('filter-expenses-status');
const filterBankSearchEl = document.getElementById('filter-bank-search');
const filterBankStatusEl = document.getElementById('filter-bank-status');

// Manual linking panel
const selectedExpVal = document.getElementById('selected-exp-val');
const selectedBankVal = document.getElementById('selected-bank-val');
const btnLinkManually = document.getElementById('btn-link-manually');
const btnClearSelection = document.getElementById('btn-clear-selection');

// Rules panel
const rulesToggleBtn = document.getElementById('rules-toggle-btn');
const rulesCloseBtn = document.getElementById('rules-close-btn');
const rulesDrawer = document.getElementById('rules-drawer');
const rulesCountBadge = document.getElementById('rules-count-badge');
const ruleBankText = document.getElementById('rule-bank-text');
const ruleExpText = document.getElementById('rule-exp-text');
const ruleExpCat = document.getElementById('rule-exp-cat');
const btnSaveManualRule = document.getElementById('btn-save-manual-rule');
const rulesListEl = document.getElementById('rules-list');

// Ignored panel
const ignoredToggleBtn = document.getElementById('ignored-toggle-btn');
const ignoredCloseBtn = document.getElementById('ignored-close-btn');
const ignoredDrawer = document.getElementById('ignored-drawer');
const ignoredCountBadge = document.getElementById('ignored-count-badge');
const ignoredListEl = document.getElementById('ignored-list');

// Rule Learning Modal
const ruleModal = document.getElementById('rule-modal');
const modalBankConcept = document.getElementById('modal-bank-concept');
const modalRulePattern = document.getElementById('modal-rule-pattern');
const modalExpConcept = document.getElementById('modal-exp-concept');
const modalRuleCategory = document.getElementById('modal-rule-category');
const btnModalCancel = document.getElementById('btn-modal-cancel');
const btnModalSave = document.getElementById('btn-modal-save');

const btnDownloadReportXlsx = document.getElementById('btn-download-report-xlsx');
const btnDownloadReportCsv = document.getElementById('btn-download-report-csv');
const themeToggleBtn = document.getElementById('theme-toggle');

// Merchant cleaning catalog
const defaultMerchantRules = [
    { pattern: /uber\s*\*?trip/i, cleanName: 'Uber', category: 'Transporte' },
    { pattern: /uber\s*\*?eats/i, cleanName: 'Uber Eats', category: 'Alimentos' },
    { pattern: /didi\s*\*?food/i, cleanName: 'DiDi Food', category: 'Alimentos' },
    { pattern: /didi\s*\*?ride/i, cleanName: 'DiDi', category: 'Transporte' },
    { pattern: /starbucks/i, cleanName: 'Starbucks', category: 'Alimentos y Bebidas' },
    { pattern: /amazon/i, cleanName: 'Amazon', category: 'Compras' },
    { pattern: /amzn/i, cleanName: 'Amazon', category: 'Compras' },
    { pattern: /mercadolibre/i, cleanName: 'Mercado Libre', category: 'Compras' },
    { pattern: /mercado\s*pago/i, cleanName: 'Mercado Pago', category: 'Transferencias' },
    { pattern: /oxxo/i, cleanName: 'Oxxo', category: 'Alimentos / Tienda' },
    { pattern: /netflix/i, cleanName: 'Netflix', category: 'Suscripciones' },
    { pattern: /spotify/i, cleanName: 'Spotify', category: 'Suscripciones' },
    { pattern: /cfe/i, cleanName: 'CFE (Luz)', category: 'Servicios' },
    { pattern: /telmex/i, cleanName: 'Telmex', category: 'Servicios' },
    { pattern: /walmart/i, cleanName: 'Walmart', category: 'Supermercado' },
    { pattern: /chedraui/i, cleanName: 'Chedraui', category: 'Supermercado' },
    { pattern: /soriana/i, cleanName: 'Soriana', category: 'Supermercado' },
    { pattern: /costco/i, cleanName: 'Costco', category: 'Supermercado' },
    { pattern: /farmacia/i, cleanName: 'Farmacia', category: 'Salud' },
    { pattern: /similares/i, cleanName: 'Farmacias Similares', category: 'Salud' }
];

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    loadRules();
    loadIgnoredSignatures();
    initEventListeners();
    renderIgnoredList();
    loadWorkspaceState();
});

function initEventListeners() {
    // Theme Toggle
    themeToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        const isLight = document.body.classList.contains('light-theme');
        themeToggleBtn.innerHTML = isLight ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    });

    // File selection listeners
    const btnSelectExpenses = document.getElementById('btn-select-expenses');
    if (btnSelectExpenses) {
        btnSelectExpenses.addEventListener('click', (e) => {
            e.stopPropagation();
            fileExpenses.click();
        });
    }

    dropZoneExp.addEventListener('click', (e) => {
        if (e.target.closest('.select-file-btn')) return;
        fileExpenses.click();
    });

    const btnSelectBankFolder = document.getElementById('btn-select-bank-folder');
    const fileBankFolder = document.getElementById('file-bank-folder');

    if (btnSelectBankFolder) {
        btnSelectBankFolder.addEventListener('click', (e) => {
            e.stopPropagation();
            if (fileBankFolder) fileBankFolder.click();
        });
    }

    dropZoneBank.addEventListener('click', (e) => {
        if (e.target.closest('.select-file-btn')) return;
        if (fileBankFolder) fileBankFolder.click();
    });

    fileExpenses.addEventListener('change', (e) => {
        if (e.target.files.length > 0) handleFilesLoad(e.target.files, 'expenses');
    });

    if (fileBankFolder) {
        fileBankFolder.addEventListener('change', (e) => {
            if (e.target.files.length > 0) handleFilesLoad(e.target.files, 'bank');
        });
    }

    // Drag over support
    [dropZoneExp, dropZoneBank].forEach((zone, idx) => {
        const type = idx === 0 ? 'expenses' : 'bank';
        zone.addEventListener('dragover', (e) => {
            e.preventDefault();
            zone.classList.add('dragover');
        });
        zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
        zone.addEventListener('drop', async (e) => {
            e.preventDefault();
            zone.classList.remove('dragover');
            try {
                if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
                    const files = await getFilesFromDataTransfer(e.dataTransfer);
                    if (files.length > 0) {
                        handleFilesLoad(files, type);
                    } else {
                        alert('No se encontraron archivos compatibles en los elementos arrastrados.');
                    }
                } else if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                    handleFilesLoad(e.dataTransfer.files, type);
                }
            } catch (error) {
                console.error("Error al procesar elementos arrastrados:", error);
                alert("Error al leer la carpeta o los archivos arrastrados.");
            }
        });
    });

    removeExpBtn.addEventListener('click', () => resetFile('expenses'));
    removeBankBtn.addEventListener('click', () => resetFile('bank'));

    // Tabs in mapping interface
    tabMapExpenses.addEventListener('click', () => {
        tabMapExpenses.classList.add('active');
        tabMapBank.classList.remove('active');
        mapContentExpenses.style.display = 'block';
        mapContentBank.style.display = 'none';
    });

    tabMapBank.addEventListener('click', () => {
        tabMapBank.classList.add('active');
        tabMapExpenses.classList.remove('active');
        mapContentBank.style.display = 'block';
        mapContentExpenses.style.display = 'none';
    });

    // Apply mappings button
    btnApplyMapping.addEventListener('click', applyManualMappings);

    // Filter Listeners
    if (filterExpSearchEl) {
        filterExpSearchEl.addEventListener('input', (e) => {
            filterExpText = e.target.value.toLowerCase();
            renderWorkspaceLists();
        });
    }
    if (filterExpStatusEl) {
        filterExpStatusEl.addEventListener('change', (e) => {
            filterExpStatus = e.target.value;
            renderWorkspaceLists();
        });
    }
    if (filterBankSearchEl) {
        filterBankSearchEl.addEventListener('input', (e) => {
            filterBankText = e.target.value.toLowerCase();
            renderWorkspaceLists();
        });
    }
    if (filterBankStatusEl) {
        filterBankStatusEl.addEventListener('change', (e) => {
            filterBankStatus = e.target.value;
            renderWorkspaceLists();
            saveWorkspaceState();
        });
    }



    const chkShowIgnoredDrawer = document.getElementById('chk-show-ignored-drawer');
    if (chkShowIgnoredDrawer) {
        chkShowIgnoredDrawer.addEventListener('change', (e) => {
            showIgnoredDrawer = e.target.checked;
            renderDrawerExpenses();
            saveWorkspaceState();
        });
    }

    // Manual Link Button Click (handled by drawer click now, keeping checks for safety)
    if (btnLinkManually) {
        btnLinkManually.addEventListener('click', linkManually);
    }
    if (btnClearSelection) {
        btnClearSelection.addEventListener('click', clearReconcileSelection);
    }

    // Manual Link Drawer Listeners
    if (closeLinkDrawerBtn) {
        closeLinkDrawerBtn.addEventListener('click', closeLinkDrawer);
    }
    if (linkDrawerOverlay) {
        linkDrawerOverlay.addEventListener('click', closeLinkDrawer);
    }
    if (filterDrawerExpenses) {
        filterDrawerExpenses.addEventListener('input', (e) => {
            filterDrawerExpConcept = e.target.value.toLowerCase();
            renderDrawerExpenses();
        });
    }
    if (filterDrawerExpensesAmount) {
        filterDrawerExpensesAmount.addEventListener('input', (e) => {
            filterDrawerExpAmount = e.target.value.trim();
            renderDrawerExpenses();
        });
    }
    const filterDrawerExpensesMonth = document.getElementById('filter-drawer-expenses-month');
    if (filterDrawerExpensesMonth) {
        filterDrawerExpensesMonth.addEventListener('change', (e) => {
            filterDrawerExpMonth = e.target.value;
            renderDrawerExpenses();
        });
    }

    // Rules Drawer actions
    rulesToggleBtn.addEventListener('click', () => {
        if (ignoredDrawer) ignoredDrawer.classList.remove('open');
        rulesDrawer.classList.toggle('open');
    });
    rulesCloseBtn.addEventListener('click', () => rulesDrawer.classList.remove('open'));
    btnSaveManualRule.addEventListener('click', addManualRule);

    // Ignored Drawer actions
    if (ignoredToggleBtn && ignoredDrawer) {
        ignoredToggleBtn.addEventListener('click', () => {
            if (rulesDrawer) rulesDrawer.classList.remove('open');
            ignoredDrawer.classList.toggle('open');
            if (ignoredDrawer.classList.contains('open')) {
                renderIgnoredList();
            }
        });
    }
    if (ignoredCloseBtn && ignoredDrawer) {
        ignoredCloseBtn.addEventListener('click', () => ignoredDrawer.classList.remove('open'));
    }

    // Modal action listeners
    btnModalCancel.addEventListener('click', () => {
        ruleModal.style.display = 'none';
        clearReconcileSelection();
        updateDashboard();
    });
    btnModalSave.addEventListener('click', saveLearnedRule);

    // Report Downloads
    btnDownloadReportXlsx.addEventListener('click', () => downloadReconciliationReport('xlsx'));
    btnDownloadReportCsv.addEventListener('click', () => downloadReconciliationReport('csv'));

    // Multi-select actions
    const btnToggleMultiselect = document.getElementById('btn-toggle-multiselect');
    if (btnToggleMultiselect) {
        btnToggleMultiselect.addEventListener('click', toggleMultiSelectMode);
    }
    const btnCancelSelection = document.getElementById('btn-cancel-selection');
    if (btnCancelSelection) {
        btnCancelSelection.addEventListener('click', cancelMultiSelection);
    }
    const btnLinkSelected = document.getElementById('btn-link-selected');
    if (btnLinkSelected) {
        btnLinkSelected.addEventListener('click', openMultiLinkDrawer);
    }
}

// Helper to recursively extract files from Drag and Drop DataTransfer objects (supporting folders)
async function getFilesFromDataTransfer(dataTransfer) {
    const files = [];
    const items = Array.from(dataTransfer.items || []);

    async function traverseEntry(entry) {
        if (!entry) return;
        if (entry.isFile) {
            const file = await new Promise((resolve, reject) => {
                entry.file(resolve, reject);
            });
            files.push(file);
        } else if (entry.isDirectory) {
            const reader = entry.createReader();
            const readBatch = () => {
                return new Promise((resolve, reject) => {
                    reader.readEntries(resolve, reject);
                });
            };

            let entries = await readBatch();
            while (entries.length > 0) {
                for (const subEntry of entries) {
                    await traverseEntry(subEntry);
                }
                entries = await readBatch();
            }
        }
    }

    const promises = items.map(item => {
        if (item.kind === 'file') {
            const entry = item.webkitGetAsEntry();
            if (entry) {
                return traverseEntry(entry);
            }
        }
        return Promise.resolve();
    });

    await Promise.all(promises);
    return files;
}

// Load files and parse them using SheetJS or PDF.js
// Load files and parse them using SheetJS or PDF.js
async function handleFilesLoad(files, type) {
    if (files.length === 0) return;

    if (type === 'expenses') {
        const file = files[0];
        processSingleFile(file, type);
        return;
    }

    // type === 'bank'
    const pdfFiles = Array.from(files).filter(f => f.name.toLowerCase().endsWith('.pdf'));

    const hasAccumulate = document.getElementById('accumulate-bank-files')?.checked || false;
    let accumulatedRows = hasAccumulate ? [...tempBankRaw] : [];
    let accumulatedSize = hasAccumulate ? parseInt(nameBank.getAttribute('data-size') || '0', 10) : 0;
    let accumulatedNames = hasAccumulate ? (nameBank.getAttribute('data-names') || '').split('\n').filter(Boolean) : [];

    if (pdfFiles.length === 0) {
        alert('No se encontraron archivos PDF de estados de cuenta en la carpeta seleccionada.');
        return;
    }

    document.getElementById('loading-modal').style.display = 'flex';
    const titleEl = document.getElementById('loading-title');
    const subtitleEl = document.getElementById('loading-subtitle');

    let totalProcessed = 0;
    const totalFiles = pdfFiles.length;

    try {
        // Process all PDFs
        for (let i = 0; i < pdfFiles.length; i++) {
            const file = pdfFiles[i];
            totalProcessed++;
            if (titleEl) titleEl.textContent = `Procesando (${totalProcessed}/${totalFiles})`;
            if (subtitleEl) subtitleEl.textContent = `Leyendo PDF: ${file.name}`;

            const arrayBuffer = await readFileAsArrayBuffer(file);
            const pdfLines = await parsePDFBankStatement(arrayBuffer);
            const newRows = pdfLines.map(t => [t.date, t.concept, t.amount, t.bankLabel, file.name]);
            
            accumulatedRows = accumulatedRows.concat(newRows);
            accumulatedSize += file.size;
            accumulatedNames.push(file.name);
        }

        document.getElementById('loading-modal').style.display = 'none';

        if (accumulatedRows.length === 0) {
            alert('No se encontraron transacciones en los archivos seleccionados.');
            if (!hasAccumulate) resetFile('bank');
            return;
        }

        dropZoneBank.style.display = 'none';
        infoBank.style.display = 'flex';

        nameBank.textContent = accumulatedNames.length === 1 
            ? accumulatedNames[0] 
            : `${accumulatedNames.length} archivos de cuenta cargados`;
            
        nameBank.title = accumulatedNames.join('\n');
        nameBank.setAttribute('data-names', accumulatedNames.join('\n'));
        nameBank.setAttribute('data-size', accumulatedSize);
        sizeBank.textContent = formatBytes(accumulatedSize);

        tempBankHeaders = ['Fecha', 'Concepto', 'Monto'];
        tempBankRaw = accumulatedRows;

        checkAutoMappings();

    } catch (error) {
        console.error(error);
        document.getElementById('loading-modal').style.display = 'none';
        alert('Error al procesar los archivos.');
        if (!hasAccumulate) resetFile('bank');
    }
}

function readFileAsRows(file) {
    return new Promise((resolve, reject) => {
        const isCsv = file.name.toLowerCase().endsWith('.csv');
        const reader = new FileReader();

        reader.onload = function(e) {
            try {
                let sheetData;
                if (isCsv) {
                    let text = e.target.result;
                    if (text.includes('\uFFFD')) {
                        const latin1Reader = new FileReader();
                        latin1Reader.onload = function(ev) {
                            try {
                                const workbook = XLSX.read(ev.target.result, { type: 'string', cellDates: true });
                                const worksheet = workbook.Sheets[workbook.SheetNames[0]];
                                const data = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
                                resolve(extractNormalizedRowsFromSheet(data));
                            } catch (err) { reject(err); }
                        };
                        latin1Reader.readAsText(file, 'ISO-8859-1');
                        return;
                    }
                    if (text.charCodeAt(0) === 0xFEFF) {
                        text = text.substring(1);
                    }
                    const workbook = XLSX.read(text, { type: 'string', cellDates: true });
                    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
                    sheetData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
                } else {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array', cellDates: true, codepage: 1252 });
                    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
                    sheetData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
                }

                resolve(extractNormalizedRowsFromSheet(sheetData));
            } catch (err) {
                reject(err);
            }
        };

        if (isCsv) {
            reader.readAsText(file, 'UTF-8');
        } else {
            reader.readAsArrayBuffer(file);
        }
    });
}

function extractNormalizedRowsFromSheet(sheetData) {
    if (sheetData.length === 0) return [];

    let headerRowIndex = 0;
    for (let i = 0; i < Math.min(sheetData.length, 10); i++) {
        const nonValCount = sheetData[i].filter(val => val !== null && val !== undefined && String(val).trim() !== '').length;
        if (nonValCount >= 3) {
            headerRowIndex = i;
            break;
        }
    }

    const headers = sheetData[headerRowIndex].map((h, idx) => {
        const val = String(h).trim();
        return val !== '' ? val : `Columna ${idx + 1}`;
    });
    
    const rawRows = sheetData.slice(headerRowIndex + 1).filter(row => {
        return row.some(val => val !== null && val !== undefined && String(val).trim() !== '');
    });

    const mapping = autoDetectColumns(headers, 'bank');
    if (mapping.date === -1 || mapping.concept === -1 || mapping.amount === -1) {
        return rawRows.map(row => [
            row[0] || '',
            row[1] || '',
            row[2] || 0
        ]);
    }

    return rawRows.map(row => [
        row[mapping.date] || '',
        row[mapping.concept] || '',
        row[mapping.amount] || 0
    ]);
}

function readFileAsArrayBuffer(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = (err) => reject(err);
        reader.readAsArrayBuffer(file);
    });
}

function processSingleFile(file, type) {
    const isCsv = file.name.toLowerCase().endsWith('.csv');

    if (isCsv) {
        // For CSV: try UTF-8 first; if garbled characters detected, retry with ISO-8859-1 (Latin-1)
        const textReader = new FileReader();
        textReader.onload = function(e) {
            try {
                let text = e.target.result;

                // Heuristic: if UTF-8 produces replacement chars (\uFFFD), retry with Latin-1
                if (text.includes('\uFFFD')) {
                    const latin1Reader = new FileReader();
                    latin1Reader.onload = function(ev) {
                        parseCsvText(ev.target.result, file, type);
                    };
                    latin1Reader.readAsText(file, 'ISO-8859-1');
                    return;
                }

                // Strip UTF-8 BOM if present
                if (text.charCodeAt(0) === 0xFEFF) {
                    text = text.substring(1);
                }

                parseCsvText(text, file, type);
            } catch (error) {
                console.error(error);
                alert('Error al leer el CSV. Verifica que sea un archivo válido.');
                resetFile(type);
            }
        };
        textReader.readAsText(file, 'UTF-8');
        return;
    }

    // For XLSX / XLS: read as ArrayBuffer with codepage 1252 (Windows Latin-1 used by Excel)
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array', cellDates: true, codepage: 1252 });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            const sheetData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

            if (sheetData.length === 0) {
                alert('El archivo cargado está vacío.');
                return;
            }

            if (type === 'expenses') {
                dropZoneExp.style.display = 'none';
                infoExpenses.style.display = 'flex';
                nameExpenses.textContent = file.name;
                sizeExpenses.textContent = formatBytes(file.size);
                parseRawFile(sheetData, 'expenses', file.name);
            } else {
                dropZoneBank.style.display = 'none';
                infoBank.style.display = 'flex';
                nameBank.textContent = file.name;
                sizeBank.textContent = formatBytes(file.size);
                parseRawFile(sheetData, 'bank', file.name);
            }
        } catch (error) {
            console.error(error);
            alert('Error al procesar el archivo. Verifica que sea un formato válido.');
            resetFile(type);
        }
    };
    reader.readAsArrayBuffer(file);
}

function parseCsvText(text, file, type) {
    // Parse CSV text string using SheetJS
    const workbook = XLSX.read(text, { type: 'string', cellDates: true });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const sheetData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

    if (sheetData.length === 0) {
        alert('El archivo CSV está vacío.');
        return;
    }

    if (type === 'expenses') {
        dropZoneExp.style.display = 'none';
        infoExpenses.style.display = 'flex';
        nameExpenses.textContent = file.name;
        sizeExpenses.textContent = formatBytes(file.size);
        parseRawFile(sheetData, 'expenses', file.name);
    } else {
        dropZoneBank.style.display = 'none';
        infoBank.style.display = 'flex';
        nameBank.textContent = file.name;
        sizeBank.textContent = formatBytes(file.size);
        parseRawFile(sheetData, 'bank', file.name);
    }
}

function resetFile(type) {
    if (type === 'expenses') {
        fileExpenses.value = '';
        tempExpensesRaw = [];
        tempExpHeaders = [];
        dropZoneExp.style.display = 'block';
        infoExpenses.style.display = 'none';
    } else {
        const fileBankFolder = document.getElementById('file-bank-folder');
        if (fileBankFolder) fileBankFolder.value = '';
        tempBankRaw = [];
        tempBankHeaders = [];
        dropZoneBank.style.display = 'block';
        infoBank.style.display = 'none';
    }
    stepMapping.style.display = 'none';
    stepResults.style.display = 'none';
    expensesList = [];
    bankList = [];
    matchedPairs = [];
    window.bankList = bankList;
    window.expensesList = expensesList;
    
    saveWorkspaceState();
}

// Parse Raw 2D sheet arrays
function parseRawFile(sheetData, type, fileName = "") {
    // Find Header Row (first row with >= 3 values)
    let headerRowIndex = 0;
    for (let i = 0; i < Math.min(sheetData.length, 10); i++) {
        const nonValCount = sheetData[i].filter(val => val !== null && val !== undefined && String(val).trim() !== '').length;
        if (nonValCount >= 3) {
            headerRowIndex = i;
            break;
        }
    }

    const fileHeaders = sheetData[headerRowIndex].map((h, index) => {
        const val = String(h).trim();
        return val !== '' ? val : `Columna ${index + 1}`;
    });

    const fileRawRows = sheetData.slice(headerRowIndex + 1).filter(row => {
        return row.some(val => val !== null && val !== undefined && String(val).trim() !== '');
    });

    if (type === 'expenses') {
        tempExpHeaders = fileHeaders;
        tempExpensesRaw = fileRawRows;
    } else {
        tempBankHeaders = fileHeaders;
        const bankLabel = detectBankLabel(fileName);
        tempBankRaw = fileRawRows.map(row => {
            const newRow = [...row];
            while (newRow.length < 3) newRow.push('');
            newRow[3] = bankLabel;
            newRow[4] = fileName || '';
            return newRow;
        });
    }

    // Check if both files are loaded before checking mappings
    if (tempExpensesRaw.length > 0 || tempBankRaw.length > 0) {
        checkAutoMappings();
    }
}

function detectBankLabel(fileName = "") {
    const selectedType = bankTypeSelect ? bankTypeSelect.value : "auto";
    if (selectedType && selectedType !== "auto") {
        if (selectedType === "bbva") return "BBVA";
        if (selectedType === "santander") return "Santander";
        if (selectedType === "banamex") return "Citibanamex";
        if (selectedType === "klar") return "Klar";
        if (selectedType === "liverpool") return "Liverpool";
        if (selectedType === "generic") return "Genérico";
    }
    
    // Auto-detect based on file name
    const nameUpper = fileName.toUpperCase();
    if (nameUpper.includes("LIVERPOOL")) return "Liverpool";
    if (nameUpper.includes("SANTANDER")) return "Santander";
    if (nameUpper.includes("BBVA") || nameUpper.includes("BANCOMER")) return "BBVA";
    if (nameUpper.includes("BANAMEX") || nameUpper.includes("CITIBANAMEX")) return "Citibanamex";
    if (nameUpper.includes("KLAR")) return "Klar";
    
    return "Excel/CSV Genérico";
}

// PDF Parser using PDF.js
async function parsePDFBankStatement(arrayBuffer) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
    
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    const numPages = pdf.numPages;
    let allLines = [];

    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        const items = textContent.items;
        if (items.length === 0) continue;

        // Group items by Y coordinate with 4px tolerance
        const linesMap = [];
        items.forEach(item => {
            const y = item.transform[5];
            let foundLine = linesMap.find(l => Math.abs(l.y - y) < 4);
            if (foundLine) {
                foundLine.items.push(item);
            } else {
                linesMap.push({ y: y, items: [item] });
            }
        });

        // Sort lines by Y descending (top of page first)
        linesMap.sort((a, b) => b.y - a.y);

        // Sort items in each line by X ascending (left to right)
        linesMap.forEach(line => {
            line.items.sort((a, b) => a.transform[4] - b.transform[4]);
            let lineText = line.items.map(it => it.str).join(' ').replace(/\s+/g, ' ').trim();
            if (lineText) {
                // Preprocess spaces around numbers and separators (e.g. "150 . 00" -> "150.00")
                lineText = lineText
                    .replace(/(\d+)\s*,\s*(\d{3})/g, '$1,$2')
                    .replace(/(\d+)\s*\.\s*(\d{2})\b/g, '$1.$2');
                allLines.push(lineText);
            }
        });
    }

    const defaultYear = extractYearFromLines(allLines);
    const statementPeriod = extractPeriodDates(allLines);
    const isLiverpool = allLines.some(l => l.toUpperCase().includes("LIVERPOOL"));
    const isSantander = allLines.some(l => l.toUpperCase().includes("SANTANDER"));
    const isBBVA = allLines.some(l => l.toUpperCase().includes("BBVA") || l.toUpperCase().includes("BANCOMER"));
    const isCitibanamex = allLines.some(l => l.toUpperCase().includes("CITIBANAMEX") || l.toUpperCase().includes("BANAMEX"));
    const isKlar = allLines.some(l => l.toUpperCase().includes("KLAR"));

    let bankLabel = "PDF Genérico";
    if (isLiverpool) bankLabel = "Liverpool";
    else if (isSantander) bankLabel = "Santander";
    else if (isBBVA) bankLabel = "BBVA";
    else if (isCitibanamex) bankLabel = "Citibanamex";
    else if (isKlar) bankLabel = "Klar";
    
    const transactions = [];
    let skipRemaining = false;
    let parseActive = true;

    const isTDC = allLines.some(l => {
        const u = l.toUpperCase();
        return u.includes("TARJETA DE CREDITO") || 
               u.includes("TARJETA DE CRÉDITO") || 
               u.includes("CREDIT CARD") || 
               u.includes("LIMITE DE CREDITO") || 
               u.includes("LÍMITE DE CRÉDITO") || 
               u.includes("PAGO MINIMO") || 
               u.includes("PAGO MÍNIMO") ||
               u.includes("LIVERPOOL");
    });

    allLines.forEach(line => {
        const lineUpper = line.toUpperCase();
        
        if (isSantander) {
            if (lineUpper.includes("DIFERIDOS A MESES SIN INTERESES") || 
                lineUpper.includes("DIFERIDOS A MESES CON INTERESES") || 
                lineUpper.includes("DESGLOSE DE MOVIMIENTOS COMPRAS Y CARGOS DIFERIDOS")) {
                parseActive = false;
            }
            if (lineUpper.includes("REGULARES") || 
                (lineUpper.includes("CARGOS") && lineUpper.includes("ABONOS") && !lineUpper.includes("RESUMEN"))) {
                parseActive = true;
            }
        }

        if (lineUpper.includes("RESUMEN DE PLANES") || 
            lineUpper.includes("MENSALIDADES CON INTERESES") || 
            lineUpper.includes("MENSALIDADES SIN INTERESES") ||
            lineUpper.includes("ATENCIÓN DE QUEJAS")) {
            skipRemaining = true;
        }

        if (skipRemaining) return;
        if (!parseActive) return;

        const tx = parseTransactionLineFromPDF(line, defaultYear, statementPeriod, isLiverpool);
        if (tx) {
            tx.bankLabel = bankLabel;
            if (isTDC) {
                tx.amount = -tx.amount;
            }
            transactions.push(tx);
        }
    });

    return transactions;
}

function extractYearFromLines(lines) {
    const yearRegex = /\b(202\d)\b/;
    for (const line of lines) {
        const match = line.match(yearRegex);
        if (match) {
            return parseInt(match[1], 10);
        }
    }
    return new Date().getFullYear();
}

function extractPeriodDates(lines) {
    const spanishMonths = {
        ene: 0, feb: 1, mar: 2, abr: 3, may: 4, jun: 5, jul: 6, ago: 7, sep: 8, oct: 9, nov: 10, dic: 11,
        enero: 0, febrero: 1, marzo: 2, abril: 3, mayo: 4, junio: 5, julio: 6, agosto: 7, septiembre: 8, octubre: 9, noviembre: 10, diciembre: 11
    };

    // Regex 1: Text months, e.g., 06-DIC-2025 AL 05-ENE-2026
    const regexText = /\b(\d{1,2})[\s\/\-de]*(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)[\s\/\-de]*(\d{4})\b.*\b(\d{1,2})[\s\/\-de]*(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)[\s\/\-de]*(\d{4})\b/i;

    // Regex 2: Numeric dates, e.g., 06/12/2025 AL 05/01/2026
    const regexNum = /\b(\d{1,2}|\d{4})[\/\-\.](\d{2})[\/\-\.](\d{1,2}|\d{4})\b.*\b(\d{1,2}|\d{4})[\/\-\.](\d{2})[\/\-\.](\d{1,2}|\d{4})\b/;

    for (const line of lines) {
        let matchText = line.match(regexText);
        if (matchText) {
            const d1 = parseInt(matchText[1], 10);
            const m1 = spanishMonths[matchText[2].toLowerCase().substring(0, 3)] || 0;
            const y1 = parseInt(matchText[3], 10);

            const d2 = parseInt(matchText[4], 10);
            const m2 = spanishMonths[matchText[5].toLowerCase().substring(0, 3)] || 0;
            const y2 = parseInt(matchText[6], 10);

            return {
                start: new Date(y1, m1, d1),
                end: new Date(y2, m2, d2)
            };
        }

        let matchNum = line.match(regexNum);
        if (matchNum) {
            let d1, m1, y1;
            if (matchNum[1].length === 4) {
                y1 = parseInt(matchNum[1], 10);
                m1 = parseInt(matchNum[2], 10) - 1;
                d1 = parseInt(matchNum[3], 10);
            } else {
                y1 = parseInt(matchNum[3], 10);
                m1 = parseInt(matchNum[2], 10) - 1;
                d1 = parseInt(matchNum[1], 10);
            }

            let d2, m2, y2;
            if (matchNum[4].length === 4) {
                y2 = parseInt(matchNum[4], 10);
                m2 = parseInt(matchNum[5], 10) - 1;
                d2 = parseInt(matchNum[6], 10);
            } else {
                y2 = parseInt(matchNum[6], 10);
                m2 = parseInt(matchNum[5], 10) - 1;
                d2 = parseInt(matchNum[4], 10);
            }

            if (y1 > 1900 && y2 > 1900 && m1 >= 0 && m1 < 12 && m2 >= 0 && m2 < 12) {
                return {
                    start: new Date(y1, m1, d1),
                    end: new Date(y2, m2, d2)
                };
            }
        }
    }
    return null;
}

function parseTransactionLineFromPDF(rawLine, defaultYear, statementPeriod, isLiverpool) {
    const line = rawLine.replace(/\|/g, ' ');
    // Regex for date extraction supporting DD/MM/YYYY, YYYY-MM-DD, and DD ENE (with optional year)
    const dateRegex1 = /\b(\d{2})[\/\-\.](\d{2})[\/\-\.](\d{2,4})\b/; // 05/12/2025
    const dateRegex2 = /\b(\d{4})[\/\-\.](\d{2})[\/\-\.](\d{2})\b/; // 2025-12-05
    const dateRegex3 = /\b(\d{1,2})[\s\/\-]*(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)(?:[\s\/\-]*(20\d{2}|19\d{2}|\d{2})\b)?/i; // 05 ENE 2026 or 05 de ABRIL
    
    let dateStr = "";
    let year = defaultYear;
    let month = 0;
    let day = 1;
    let hasParsedDate = false;
    
    let match1 = line.match(dateRegex1);
    let match2 = line.match(dateRegex2);
    let match3 = line.match(dateRegex3);
    
    let dateIdx = -1;
    
    if (match1) {
        dateStr = match1[0];
        dateIdx = line.indexOf(dateStr);
        day = parseInt(match1[1], 10);
        month = parseInt(match1[2], 10) - 1;
        year = parseInt(match1[3], 10);
        if (match1[3].length === 2) {
            year += year < 50 ? 2000 : 1900;
        }
        hasParsedDate = true;
    } else if (match2) {
        dateStr = match2[0];
        dateIdx = line.indexOf(dateStr);
        year = parseInt(match2[1], 10);
        month = parseInt(match2[2], 10) - 1;
        day = parseInt(match2[3], 10);
        hasParsedDate = true;
    } else if (match3) {
        dateStr = match3[0];
        dateIdx = line.indexOf(dateStr);
        day = parseInt(match3[1], 10);
        const mStr = match3[2].toLowerCase().substring(0, 3);
        const spanishMonths = {
            ene: 0, feb: 1, mar: 2, abr: 3, may: 4, jun: 5, jul: 6, ago: 7, sep: 8, oct: 9, nov: 10, dic: 11,
            jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
        };
        month = spanishMonths[mStr] !== undefined ? spanishMonths[mStr] : 0;
        if (match3[3]) {
            year = parseInt(match3[3], 10);
            if (match3[3].length === 2) {
                year += year < 50 ? 2000 : 1900;
            }
        } else {
            year = defaultYear;
            if (statementPeriod) {
                const yStart = statementPeriod.start.getFullYear();
                const yEnd = statementPeriod.end.getFullYear();
                
                const cand1 = new Date(yStart, month, day);
                const cand2 = new Date(yEnd, month, day);
                
                if (cand1 >= statementPeriod.start && cand1 <= statementPeriod.end) {
                    year = yStart;
                } else if (cand2 >= statementPeriod.start && cand2 <= statementPeriod.end) {
                    year = yEnd;
                }
            }
        }
        hasParsedDate = true;
    }
    
    if (!hasParsedDate) return null;
    
    // Strip the date from the line
    let postDateText = line.substring(dateIdx + dateStr.length).trim();
    
    // Check if remaining text starts with a second date (allowing optional space)
    const secondDateMatch = postDateText.match(new RegExp('^\\s*' + dateRegex3.source, 'i'));
    if (secondDateMatch) {
        postDateText = postDateText.substring(secondDateMatch[0].length).trim();
    }
    
    // Remove "1 de 3" or similar trailing pagination commonly used in credit card statements
    let cleanLine = postDateText.replace(/\b\d+\s+de\s+\d+\b/i, '').trim();
    
    // Tokenize
    const tokens = cleanLine.split(/\s+/).filter(t => t.trim() !== "");
    if (tokens.length < 2) return null;
    
    // Find all tokens that match monetary format (with decimals)
    const monetaryIndices = [];
    tokens.forEach((t, i) => {
        if (isMonetaryFormat(t)) {
            monetaryIndices.push(i);
        }
    });
    
    let amountIdx = -1;
    let conceptEndIdx = -1;
    
    if (monetaryIndices.length > 0) {
        // We have formatted monetary values (prioritized)
        if (monetaryIndices.length === 1) {
            amountIdx = monetaryIndices[0];
            conceptEndIdx = amountIdx;
        } else if (monetaryIndices.length === 2) {
            amountIdx = monetaryIndices[0]; // First is transaction amount, second is running balance
            conceptEndIdx = amountIdx;
        } else {
            // 3 or more (e.g. installments payment: Original, Balance, Monthly payment)
            amountIdx = monetaryIndices[monetaryIndices.length - 1]; // The last one is the monthly payment
            conceptEndIdx = monetaryIndices[0]; // Concept ends before the first money token
        }
    } else {
        // Fallback: search for any numeric tokens
        const numericIndices = [];
        tokens.forEach((t, i) => {
            if (isNumericAmount(t)) {
                numericIndices.push(i);
            }
        });
        
        if (numericIndices.length === 0) return null;
        
        if (numericIndices.length === 1) {
            amountIdx = numericIndices[0];
            conceptEndIdx = amountIdx;
        } else if (numericIndices.length === 2) {
            amountIdx = numericIndices[0];
            conceptEndIdx = amountIdx;
        } else {
            amountIdx = numericIndices[numericIndices.length - 1];
            conceptEndIdx = numericIndices[0];
        }
    }
    
    let amount = cleanAmountValue(tokens[amountIdx]);
    
    // Concept is everything before the first money token
    let conceptTokens = tokens.slice(0, conceptEndIdx);
    
    // Clean trailing signs or currency symbols from concept in a loop
    while (conceptTokens.length > 0) {
        const lastToken = conceptTokens[conceptTokens.length - 1].trim().toUpperCase();
        if (lastToken === '+' || lastToken === '-' || lastToken === '$' || lastToken === 'MXN' || lastToken === 'USD') {
            if (lastToken === '-') {
                amount = -Math.abs(amount);
            }
            conceptTokens.pop();
        } else {
            break;
        }
    }
    
    let concept = conceptTokens.join(' ').trim();
    
    // Strip Mexican RFC codes (Corporate 12-char or Individual 13-char) with optional MX country code
    concept = concept.replace(/\b[A-Z&]{3,4}\s?\d{6}[A-Z0-9]{3}(?:MX)?\b/gi, '');
    concept = concept.replace(/\s+/g, ' ').trim();
    if (concept.length === 0) return null;

    if (isLiverpool) {
        concept = concept.replace(/^\d{3}\s+/, '');
        concept = concept.replace(/\b\d{2}\s+MENS\s+S\/INTERESES\b/i, '');
        concept = concept.replace(/\bPRESUPUESTO\b/i, '');
        concept = concept.replace(/\s+/g, ' ').trim();
    }

    const conceptUpper = concept.toUpperCase();
    if (conceptUpper.includes("SALDO AL CORTE") || 
        conceptUpper.includes("SALDO ANTERIOR") || 
        conceptUpper.includes("TOTAL DE TRANSACCIONES") || 
        conceptUpper.includes("TOTAL DE CARGOS") || 
        conceptUpper.includes("PAGO PARA NO GENERAR") || 
        conceptUpper.includes("PAGO MINIMO")) {
        return null;
    }
    
    // Format Date ISO
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    const cleanDateStr = `${year}-${mm}-${dd}`;
    
    return {
        date: cleanDateStr,
        concept: concept,
        amount: amount
    };
}

function isMonetaryFormat(str) {
    let s = str.trim().toUpperCase();
    // Strip leading/trailing signs, currency symbols, and spaces
    s = s.replace(/^[\$\-\+\(\)]+/, '').replace(/[\)\sMXN]+$/, '');
    // Replace commas (thousand separators)
    const clean = s.replace(/,/g, '');
    // Check if it consists of digits and exactly one decimal dot followed by two digits
    return /^\d+\.\d{2}$/.test(clean);
}

function isNumericAmount(str) {
    let s = str.trim().toUpperCase();
    // Strip leading/trailing signs, currency symbols, and spaces
    s = s.replace(/^[\$\-\+\(\)]+/, '').replace(/[\)\sMXN]+$/, '');
    // Replace commas (thousand separators)
    const clean = s.replace(/,/g, '');
    // Must be composed only of digits and at most one decimal point
    return /^\d+(\.\d+)?$/.test(clean);
}

function cleanAmountValue(str) {
    const s = str.trim().toUpperCase();
    let isNeg = s.includes('-') || s.includes('(');
    const clean = s.replace(/[\$\-\+\(\)\,\sMXN]/g, '');
    let val = parseFloat(clean);
    return isNeg ? -Math.abs(val) : val;
}

// Check auto mappings for both tables
function checkAutoMappings() {
    tempExpMapping = autoDetectColumns(tempExpHeaders, 'expenses');
    tempBankMapping = autoDetectColumns(tempBankHeaders, 'bank');

    const expOk = tempExpensesRaw.length > 0 
        ? (tempExpMapping.date !== -1 && tempExpMapping.concept !== -1 && tempExpMapping.amount !== -1) 
        : true;
    const bankOk = tempBankRaw.length > 0 
        ? (tempBankMapping.date !== -1 && tempBankMapping.concept !== -1 && tempBankMapping.amount !== -1) 
        : true;

    populateMappingSelects();

    if ((tempExpensesRaw.length > 0 || tempBankRaw.length > 0) && expOk && bankOk) {
        // Auto mapped perfectly, bypass step 2
        stepMapping.style.display = 'none';
        applyReconciliation();
    } else {
        // Open manual mapping config panel
        stepMapping.style.display = 'block';
        stepResults.style.display = 'none';
        
        // Open the mapping tab where it failed
        if (!expOk) {
            tabMapExpenses.click();
        } else if (!bankOk) {
            tabMapBank.click();
        }
    }
}

function autoDetectColumns(headersList, type) {
    const mappingObj = type === 'expenses' 
        ? { date: -1, concept: -1, amount: -1 } 
        : { date: -1, concept: -1, amount: -1 };

    headersList.forEach((h, index) => {
        const headerLower = h.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

        if (mappingObj.date === -1 && (headerLower.includes('fecha') || headerLower.includes('date') || headerLower.includes('dia') || headerLower.includes('transac'))) {
            mappingObj.date = index;
        }

        if (mappingObj.concept === -1 && (headerLower.includes('concepto') || headerLower.includes('descripcion') || headerLower.includes('concept') || headerLower.includes('description') || headerLower.includes('detalle') || headerLower.includes('establecimiento') || headerLower.includes('comercio') || headerLower.includes('motivo') || headerLower.includes('nota') || headerLower.includes('note') || headerLower.includes('comentario'))) {
            mappingObj.concept = index;
        }

        if (mappingObj.amount === -1 && (headerLower.includes('monto') || headerLower.includes('cantidad') || headerLower.includes('importe') || headerLower.includes('amount') || headerLower.includes('total') || headerLower.includes('retiro') || headerLower.includes('cargo') || headerLower.includes('debit') || headerLower.includes('egreso') || headerLower.includes('valor'))) {
            mappingObj.amount = index;
        }
    });

    return mappingObj;
}

function populateMappingSelects() {
    // Expenses
    populateDropdown(mapExpDate, tempExpHeaders, tempExpMapping.date, true, tempExpensesRaw);
    populateDropdown(mapExpConcept, tempExpHeaders, tempExpMapping.concept, true, tempExpensesRaw);
    populateDropdown(mapExpAmount, tempExpHeaders, tempExpMapping.amount, true, tempExpensesRaw);

    // Bank
    populateDropdown(mapBankDate, tempBankHeaders, tempBankMapping.date, true, tempBankRaw);
    populateDropdown(mapBankConcept, tempBankHeaders, tempBankMapping.concept, true, tempBankRaw);
    populateDropdown(mapBankAmount, tempBankHeaders, tempBankMapping.amount, true, tempBankRaw);
}

function populateDropdown(selectEl, headersList, currentVal, required, sampleRows) {
    selectEl.innerHTML = '';
    
    if (!required) {
        const optNone = document.createElement('option');
        optNone.value = "-1";
        optNone.textContent = "-- Ninguna --";
        selectEl.appendChild(optNone);
    } else {
        const optDefault = document.createElement('option');
        optDefault.value = "-1";
        optDefault.textContent = "-- Seleccionar --";
        selectEl.appendChild(optDefault);
    }

    headersList.forEach((h, index) => {
        const opt = document.createElement('option');
        opt.value = index;
        
        let sample = 'Vacío';
        for (let i = 0; i < Math.min(sampleRows.length, 5); i++) {
            if (sampleRows[i] && sampleRows[i][index] !== undefined && String(sampleRows[i][index]).trim() !== '') {
                sample = String(sampleRows[i][index]).substring(0, 15);
                break;
            }
        }
        
        opt.textContent = `${h} (ej: ${sample})`;
        if (index === currentVal) {
            opt.selected = true;
        }
        selectEl.appendChild(opt);
    });
}

function applyManualMappings() {
    tempExpMapping.date = parseInt(mapExpDate.value);
    tempExpMapping.concept = parseInt(mapExpConcept.value);
    tempExpMapping.amount = parseInt(mapExpAmount.value);

    tempBankMapping.date = parseInt(mapBankDate.value);
    tempBankMapping.concept = parseInt(mapBankConcept.value);
    tempBankMapping.amount = parseInt(mapBankAmount.value);

    if (tempExpMapping.date === -1 || tempExpMapping.concept === -1 || tempExpMapping.amount === -1 ||
        tempBankMapping.date === -1 || tempBankMapping.concept === -1 || tempBankMapping.amount === -1) {
        alert('Por favor selecciona todas las columnas requeridas marcadas con asterisco (*).');
        return;
    }

    stepMapping.style.display = 'none';
    applyReconciliation();
}

// Core Reconciliation Process
function applyReconciliation() {
    expensesList = [];
    bankList = [];
    matchedPairs = [];
    window.bankList = bankList;
    window.expensesList = expensesList;

    const expDateCol = tempExpensesRaw.map(r => r[tempExpMapping.date]).filter(Boolean);
    const bankDateCol = tempBankRaw.map(r => r[tempBankMapping.date]).filter(Boolean);
    
    const expDateHeuristic = detectColumnDateFormat(expDateCol);
    const bankDateHeuristic = detectColumnDateFormat(bankDateCol);

    // 1. Process Expenses
    tempExpensesRaw.forEach((row, idx) => {
        const rawDate = row[tempExpMapping.date];
        const rawConcept = row[tempExpMapping.concept];
        const rawAmount = row[tempExpMapping.amount];
        const rawCategory = '';

        const { cleanDate } = normalizeDate(rawDate, expDateHeuristic);
        const { cleanAmount } = normalizeAmount(rawAmount);
        const { cleanConcept, cleanCategory } = normalizeConcept(rawConcept, rawCategory);

        expensesList.push({
            id: `exp-${idx}`,
            rowNum: idx + 2,
            date: cleanDate || '1970-01-01',
            concept: cleanConcept,
            rawConcept: rawConcept,
            amount: isNaN(cleanAmount) ? 0.0 : cleanAmount,
            category: cleanCategory,
            status: 'unmatched',
            matchId: null
        });
    });

    // 2. Process Bank Statement
    tempBankRaw.forEach((row, idx) => {
        const rawDate = row[tempBankMapping.date];
        const rawConcept = row[tempBankMapping.concept];
        const rawAmount = row[tempBankMapping.amount];

        const { cleanDate } = normalizeDate(rawDate, bankDateHeuristic);
        const { cleanAmount } = normalizeAmount(rawAmount);
        
        const { cleanConcept } = normalizeConcept(rawConcept, '');

        bankList.push({
            id: `bank-${idx}`,
            rowNum: idx + 2,
            date: cleanDate || '1970-01-01',
            concept: cleanConcept,
            rawConcept: rawConcept,
            amount: isNaN(cleanAmount) ? 0.0 : cleanAmount,
            status: 'unmatched',
            matchId: null,
            bankLabel: row[3] || 'Desconocido',
            fileName: row[4] || ''
        });
    });

    // 3. Execution of Matching Algorithm
    executeReconciliationMatching();

    // 4. Update UI
    stepResults.style.display = 'block';
    updateDashboard();
    saveWorkspaceState();
}

function executeReconciliationMatching() {
    const manualInMatched = matchedPairs.some(p => p.type === 'manual');
    if (!manualInMatched) {
        loadManualLinks();
    }

    recalculateMatchStatuses();

    const activeRules = [...rulesList, ...defaultMerchantRules];

    // Pass 1: Match applying Rules database
    expensesList.forEach(exp => {
        if (exp.status === 'matched' || exp.status === 'ignored') return;

        for (const bank of bankList) {
            if (bank.status === 'matched' || bank.status === 'ignored') continue;

            const amtEq = Math.abs(exp.amount) === Math.abs(bank.amount);
            if (!amtEq) continue;

            const daysDiff = getDateDiffDays(exp.date, bank.date);
            if (daysDiff > 15) continue;

            let matchesRule = false;
            for (const rule of activeRules) {
                const pattern = rule.pattern || new RegExp(escapeRegex(rule.bankPattern), 'i');
                const ruleExpName = rule.cleanName || rule.expPattern;
                
                if (pattern.test(bank.rawConcept || bank.concept) && areConceptsSimilar(exp.concept, ruleExpName)) {
                    matchesRule = true;
                    break;
                }
            }

            if (matchesRule) {
                linkTransactions(exp.id, bank.id, 'rule');
                break;
            }
        }
    });

    // Pass 2: Direct Auto Match
    expensesList.forEach(exp => {
        if (exp.status === 'matched' || exp.status === 'ignored') return;

        for (const bank of bankList) {
            if (bank.status === 'matched' || bank.status === 'ignored') continue;

            const amtEq = Math.abs(exp.amount) === Math.abs(bank.amount);
            if (!amtEq) continue;

            const daysDiff = getDateDiffDays(exp.date, bank.date);
            if (daysDiff > 7) continue;

            const sharedWords = getSharedWords(exp.concept, bank.concept);
            const isSimilar = sharedWords.length > 0 || areConceptsSimilar(exp.concept, bank.concept);

            if (isSimilar) {
                linkTransactions(exp.id, bank.id, 'auto');
                break;
            }
        }
    });

    // Pass 3: Suggested Matches (Discrepancies)
    expensesList.forEach(exp => {
        if (exp.status === 'matched' || exp.status === 'ignored') return;

        for (const bank of bankList) {
            if (bank.status === 'matched' || bank.status === 'ignored') continue;

            const amtEq = Math.abs(exp.amount) === Math.abs(bank.amount);
            if (!amtEq) continue;

            const daysDiff = getDateDiffDays(exp.date, bank.date);
            if (daysDiff > 3) continue;

            linkTransactions(exp.id, bank.id, 'auto');
            break;
        }
    });
}

function recalculateMatchStatuses() {
    // 1. Reset all statuses and initialize remaining trackers
    expensesList.forEach(e => {
        const sig = getTransactionSignature(e, 'expense');
        if (ignoredSignatures.has(sig)) {
            e.status = 'ignored';
            e.matchedAmount = 0;
            e.remaining = 0;
        } else {
            e.status = 'unmatched';
            e.matchedAmount = 0;
            e.remaining = Math.abs(e.amount);
        }
        e.matchIds = [];
        e.matchId = null;
    });
    bankList.forEach(b => {
        const sig = getTransactionSignature(b, 'bank');
        if (ignoredSignatures.has(sig)) {
            b.status = 'ignored';
            b.matchedAmount = 0;
            b.remaining = 0;
        } else {
            b.status = 'unmatched';
            b.matchedAmount = 0;
            b.remaining = Math.abs(b.amount);
        }
        b.matchIds = [];
        b.matchId = null;
    });

    // 2. Iterate through matchedPairs and distribute amounts greedily
    matchedPairs.forEach(pair => {
        const exp = expensesList.find(e => e.id === pair.expenseId);
        const bank = bankList.find(b => b.id === pair.bankId);
        
        if (exp && bank) {
            // The amount to reconcile in this pair is the minimum of their remaining balances
            const amt = Math.min(exp.remaining, bank.remaining);
            
            // If there's remaining amount to match on both sides, reconcile it
            if (amt > 0) {
                exp.matchedAmount += amt;
                exp.remaining -= amt;
                exp.matchIds.push(pair.id);

                bank.matchedAmount += amt;
                bank.remaining -= amt;
                bank.matchIds.push(pair.id);
            } else {
                // Fallback for cases where one or both are already fully matched but linked
                exp.matchIds.push(pair.id);
                bank.matchIds.push(pair.id);
            }
        }
    });

    // 3. Set final statuses based on matched sums
    expensesList.forEach(e => {
        const sig = getTransactionSignature(e, 'expense');
        if (ignoredSignatures.has(sig)) {
            e.status = 'ignored';
            e.matchId = null;
        } else if (e.matchedAmount === 0) {
            e.status = 'unmatched';
        } else if (Math.abs(e.matchedAmount - Math.abs(e.amount)) < 0.05) {
            e.status = 'matched';
        } else {
            e.status = 'partially-matched';
        }
        if (e.status !== 'ignored') {
            e.matchId = e.matchIds[0] || null;
        }
        // Clean temp tracker
        delete e.remaining;
    });

    bankList.forEach(b => {
        const sig = getTransactionSignature(b, 'bank');
        if (ignoredSignatures.has(sig)) {
            b.status = 'ignored';
            b.matchId = null;
        } else if (b.matchedAmount === 0) {
            b.status = 'unmatched';
        } else if (Math.abs(b.matchedAmount - Math.abs(b.amount)) < 0.05) {
            b.status = 'matched';
        } else {
            b.status = 'partially-matched';
        }
        if (b.status !== 'ignored') {
            b.matchId = b.matchIds[0] || null;
        }
        // Clean temp tracker
        delete b.remaining;
    });
}

function linkTransactions(expId, bankId, type) {
    const exp = expensesList.find(e => e.id === expId);
    const bank = bankList.find(b => b.id === bankId);

    if (exp && bank) {
        const matchId = `match-${matchedPairs.length}-${Date.now()}`;
        
        matchedPairs.push({
            id: matchId,
            expenseId: expId,
            bankId: bankId,
            type: type
        });

        recalculateMatchStatuses();

        if (type === 'manual') {
            saveManualLinks();
        }
        saveWorkspaceState();
    }
}

function unlinkTransactions(matchId) {
    const matchIdx = matchedPairs.findIndex(m => m.id === matchId);
    if (matchIdx !== -1) {
        const pair = matchedPairs[matchIdx];
        matchedPairs.splice(matchIdx, 1);
        recalculateMatchStatuses();
        
        if (pair.type === 'manual') {
            saveManualLinks();
        }
        saveWorkspaceState();
    }
}

function linkManually() {
    if (!selectedExpenseId || !selectedBankId) return;

    const exp = expensesList.find(e => e.id === selectedExpenseId);
    const bank = bankList.find(b => b.id === selectedBankId);

    if (exp && bank) {
        if (exp.status === 'matched' || bank.status === 'matched') {
            alert('Una de las transacciones ya está conciliada.');
            return;
        }

        linkTransactions(selectedExpenseId, selectedBankId, 'manual');

        const sharedWords = getSharedWords(exp.concept, bank.concept);
        if (sharedWords.length === 0 && !areConceptsSimilar(exp.concept, bank.concept)) {
            modalBankConcept.textContent = bank.concept;
            modalRulePattern.value = cleanPatternSuggestion(bank.concept);
            modalExpConcept.textContent = exp.concept;
            modalRuleCategory.value = exp.category;
            
            ruleModal.style.display = 'flex';
        } else {
            clearReconcileSelection();
            updateDashboard();
        }
    }
}

function cleanPatternSuggestion(text) {
    // Remove digits (which represent card numbers, dates, IDs)
    let clean = text.replace(/\d+/g, '')
                    .replace(/\s+/g, ' ')
                    .trim();
    
    // Split by space and extract the first block, joining short prefixes (e.g. "Pp*" or "SP*")
    const words = clean.split(' ').filter(Boolean);
    if (words.length > 0) {
        if (words[0].length <= 3 && words.length > 1) {
            return `${words[0]} ${words[1]}`;
        }
        return words[0];
    }
    return text;
}

function saveLearnedRule() {
    const pattern = modalRulePattern.value.trim();
    const matchTo = modalExpConcept.textContent;
    const category = modalRuleCategory.value.trim();

    if (pattern) {
        const newRule = {
            id: `rule-${Date.now()}`,
            bankPattern: pattern,
            expPattern: matchTo,
            category: category
        };

        rulesList.push(newRule);
        saveRules();
        renderRulesList();

        const unmatchedBefore = bankList.filter(b => b.status === 'unmatched').length;

        reapplyRulesAndMatches();

        const unmatchedAfter = bankList.filter(b => b.status === 'unmatched').length;
        const newMatches = unmatchedBefore - unmatchedAfter;

        if (newMatches > 0) {
            alert(`¡Regla aprendida y guardada con éxito!\nEl movimiento actual quedó vinculado y se conciliaron automáticamente ${newMatches} transacciones similares adicionales.`);
        } else {
            alert(`¡Regla aprendida y guardada con éxito!\nEl movimiento actual quedó vinculado. No se encontraron transacciones similares adicionales en este momento.`);
        }
    }

    ruleModal.style.display = 'none';
    clearReconcileSelection();
}

function reapplyRulesAndMatches() {
    const manualPairs = matchedPairs.filter(p => p.type === 'manual');
    
    // Re-normalize all concepts using the updated rules list
    expensesList.forEach(e => {
        const { cleanConcept, cleanCategory } = normalizeConcept(e.rawConcept || e.concept, '');
        e.concept = cleanConcept;
        e.category = cleanCategory;
        e.status = 'unmatched';
        e.matchId = null;
    });
    bankList.forEach(b => {
        const { cleanConcept } = normalizeConcept(b.rawConcept || b.concept, '');
        b.concept = cleanConcept;
        b.status = 'unmatched';
        b.matchId = null;
    });
    
    matchedPairs = [];

    manualPairs.forEach(pair => {
        const exp = expensesList.find(e => e.id === pair.expenseId);
        const bank = bankList.find(b => b.id === pair.bankId);
        if (exp && bank) {
            exp.status = 'matched';
            exp.matchId = pair.id;
            bank.status = 'matched';
            bank.matchId = pair.id;
            matchedPairs.push(pair);
        }
    });

    executeReconciliationMatching();
    updateDashboard();
    saveWorkspaceState();
}

// Rule Database (localStorage)
function loadRules() {
    const saved = localStorage.getItem('antigravity_reco_rules');
    if (saved) {
        rulesList = JSON.parse(saved);
    } else {
        rulesList = [];
    }
    renderRulesList();
}

function saveRules() {
    localStorage.setItem('antigravity_reco_rules', JSON.stringify(rulesList));
}

function saveManualLinks() {
    const manualLinks = [];
    matchedPairs.forEach(pair => {
        if (pair.type === 'manual') {
            const exp = expensesList.find(e => e.id === pair.expenseId);
            const bank = bankList.find(b => b.id === pair.bankId);
            if (exp && bank) {
                const bankSig = `${bank.date}|${bank.concept}|${bank.amount}|${bank.bankLabel || ''}`;
                const expSig = `${exp.date}|${exp.concept}|${exp.amount}|${exp.category || ''}`;
                manualLinks.push({ bankSig, expSig });
            }
        }
    });
    localStorage.setItem('antigravity_manual_links', JSON.stringify(manualLinks));
}

function loadManualLinks() {
    const saved = localStorage.getItem('antigravity_manual_links');
    if (!saved) return;
    
    try {
        const manualLinks = JSON.parse(saved);
        let restoredCount = 0;
        
        manualLinks.forEach(link => {
            const bank = bankList.find(b => {
                const sig = `${b.date}|${b.concept}|${b.amount}|${b.bankLabel || ''}`;
                return sig === link.bankSig && b.status !== 'matched';
            });
            
            const exp = expensesList.find(e => {
                const sig = `${e.date}|${e.concept}|${e.amount}|${e.category || ''}`;
                return sig === link.expSig && e.status !== 'matched';
            });
            
            if (bank && exp) {
                const matchId = `match-${matchedPairs.length}-${Date.now()}`;
                
                bank.status = 'matched';
                bank.matchId = matchId;
                exp.status = 'matched';
                exp.matchId = matchId;

                matchedPairs.push({
                    id: matchId,
                    expenseId: exp.id,
                    bankId: bank.id,
                    type: 'manual'
                });
                restoredCount++;
            }
        });
        
        if (restoredCount > 0) {
            recalculateMatchStatuses();
            console.log(`[RESTORED] Restored ${restoredCount} manual links from localStorage.`);
        }
    } catch (e) {
        console.error("Error loading manual links from localStorage:", e);
    }
}

function renderRulesList() {
    rulesCountBadge.textContent = rulesList.length;
    rulesListEl.innerHTML = '';

    if (rulesList.length === 0) {
        rulesListEl.innerHTML = '<li class="small-text p-3 text-center color-muted">No hay reglas registradas aún. El sistema las aprenderá cuando realices vínculos manuales.</li>';
        return;
    }

    rulesList.forEach(rule => {
        const li = document.createElement('li');
        li.className = 'rule-card-item';
        li.innerHTML = `
            <div class="rule-info">
                <span class="rule-pattern" title="${rule.bankPattern}">${rule.bankPattern}</span>
                <span class="rule-match-to">
                    <i class="fa-solid fa-arrow-right-long"></i> ${rule.expPattern}
                    <span class="item-tag" style="margin-left: 5px;">${rule.category}</span>
                </span>
            </div>
            <button class="btn-icon remove-file-btn" onclick="deleteRule('${rule.id}')" title="Eliminar Regla">
                <i class="fa-solid fa-trash-can"></i>
            </button>
        `;
        rulesListEl.appendChild(li);
    });
}

window.deleteRule = function(id) {
    rulesList = rulesList.filter(r => r.id !== id);
    saveRules();
    renderRulesList();
    reapplyRulesAndMatches();
};

window.breakManualLink = function(matchId) {
    if (confirm("¿Deseas romper el vínculo de conciliación para esta transacción?")) {
        unlinkTransactions(matchId);
        reapplyRulesAndMatches();
    }
};

function addManualRule() {
    const bankText = ruleBankText.value.trim();
    const expText = ruleExpText.value.trim();
    const expCat = ruleExpCat.value.trim() || 'Otros';

    if (!bankText || !expText) {
        alert('Por favor rellena los campos requeridos para la regla.');
        return;
    }

    const newRule = {
        id: `rule-${Date.now()}`,
        bankPattern: bankText,
        expPattern: expText,
        category: expCat
    };

    rulesList.push(newRule);
    saveRules();
    renderRulesList();

    ruleBankText.value = '';
    ruleExpText.value = '';
    ruleExpCat.value = '';

    const unmatchedBefore = bankList.filter(b => b.status === 'unmatched').length;

    reapplyRulesAndMatches();

    const unmatchedAfter = bankList.filter(b => b.status === 'unmatched').length;
    const newMatches = unmatchedBefore - unmatchedAfter;

    if (newMatches > 0) {
        alert(`¡Regla manual creada con éxito!\nSe conciliaron automáticamente ${newMatches} transacciones similares.`);
    } else {
        alert(`¡Regla manual creada con éxito!\nNo se encontraron transacciones adicionales coincidentes en este momento.`);
    }
}

// Selection & UI Logic for Columns
function clearReconcileSelection() {
    selectedExpenseId = null;
    selectedBankId = null;

    if (selectedExpVal) {
        selectedExpVal.textContent = "Ninguno";
        selectedExpVal.parentElement.classList.remove('selected');
    }
    if (selectedBankVal) {
        selectedBankVal.textContent = "Ninguno";
        selectedBankVal.parentElement.classList.remove('selected');
    }

    if (btnLinkManually) {
        btnLinkManually.disabled = true;
    }

    const cards = document.querySelectorAll('.reco-item');
    cards.forEach(c => c.classList.remove('selected'));
}

function selectItem(id, type) {
    const itemEl = document.getElementById(id);
    if (!itemEl) return;

    const isMatched = itemEl.classList.contains('status-matched') || itemEl.classList.contains('status-matched-manually');

    if (isMatched) {
        const obj = type === 'expenses' ? expensesList.find(e => e.id === id) : bankList.find(b => b.id === id);
        if (confirm(`¿Deseas romper el vínculo de conciliación para esta transacción?`)) {
            unlinkTransactions(obj.matchId);
            reapplyRulesAndMatches();
        }
        return;
    }

    if (type === 'expenses') {
        if (selectedExpenseId === id) {
            selectedExpenseId = null;
            itemEl.classList.remove('selected');
            if (selectedExpVal) selectedExpVal.textContent = "Ninguno";
        } else {
            if (selectedExpenseId) {
                const prev = document.getElementById(selectedExpenseId);
                if (prev) prev.classList.remove('selected');
            }
            selectedExpenseId = id;
            itemEl.classList.add('selected');
            
            const exp = expensesList.find(e => e.id === id);
            if (selectedExpVal) selectedExpVal.textContent = `${exp.concept} (${formatCurrency(exp.amount)})`;
        }
    } else {
        if (selectedBankId === id) {
            selectedBankId = null;
            itemEl.classList.remove('selected');
            if (selectedBankVal) selectedBankVal.textContent = "Ninguno";
        } else {
            if (selectedBankId) {
                const prev = document.getElementById(selectedBankId);
                if (prev) prev.classList.remove('selected');
            }
            selectedBankId = id;
            itemEl.classList.add('selected');
            
            const bank = bankList.find(b => b.id === id);
            if (selectedBankVal) selectedBankVal.textContent = `${bank.concept} (${formatCurrency(bank.amount)})`;
        }
    }

    if (btnLinkManually) {
        btnLinkManually.disabled = !(selectedExpenseId && selectedBankId);
    }
}
function toggleMultiSelectMode() {
    isMultiSelectMode = !isMultiSelectMode;
    selectedBankIds.clear();
    activeGroupedExpenseId = null;
    clearReconcileSelection(); // Clear single select state
    
    const btn = document.getElementById('btn-toggle-multiselect');
    const icon = document.getElementById('icon-multiselect');
    const text = document.getElementById('text-multiselect');
    
    if (isMultiSelectMode) {
        if (btn) {
            btn.style.borderColor = '#f59e0b';
            btn.style.color = '#f59e0b';
            btn.style.background = 'rgba(245, 158, 11, 0.05)';
        }
        if (icon) icon.className = 'fa-solid fa-square-check';
        if (text) text.textContent = 'Modo Selección';
        
        // Open drawer immediately when starting multi-select
        openMultiLinkDrawer();
    } else {
        if (btn) {
            btn.style.borderColor = '';
            btn.style.color = '';
            btn.style.background = '';
        }
        if (icon) icon.className = 'fa-regular fa-square-check';
        if (text) text.textContent = 'Selección Múltiple';
        
        closeLinkDrawer();
    }
    
    updateSelectionBar();
    renderWorkspaceLists();
}

function cancelMultiSelection() {
    isMultiSelectMode = false;
    selectedBankIds.clear();
    activeGroupedExpenseId = null;
    
    const btn = document.getElementById('btn-toggle-multiselect');
    const icon = document.getElementById('icon-multiselect');
    const text = document.getElementById('text-multiselect');
    
    if (btn) {
        btn.style.borderColor = '';
        btn.style.color = '';
        btn.style.background = '';
    }
    if (icon) icon.className = 'fa-regular fa-square-check';
    if (text) text.textContent = 'Selección Múltiple';
    
    updateSelectionBar();
    renderWorkspaceLists();
}

function toggleBankSelection(bankId) {
    const bank = bankList.find(b => b.id === bankId);
    if (!bank) return;
    
    if (bank.status === 'matched') {
        alert('Este movimiento ya está conciliado. Desvincúlalo primero si deseas seleccionarlo.');
        return;
    }
    
    const div = document.getElementById(bankId);
    
    if (selectedBankIds.has(bankId)) {
        selectedBankIds.delete(bankId);
        if (div) div.classList.remove('is-selected');
    } else {
        selectedBankIds.add(bankId);
        if (div) div.classList.add('is-selected');
    }
    
    updateSelectionBar();
    updateMultiLinkDrawerAmount();
    renderDrawerExpenses(); // Re-render candidate expenses list in drawer to update real-time preview matches
}

function updateSelectionBar() {
    const bar = document.getElementById('selection-bar');
    const countEl = document.getElementById('selection-count');
    const sumEl = document.getElementById('selection-sum');
    
    if (!bar) return;
    
    if (isMultiSelectMode && selectedBankIds.size > 0) {
        bar.style.display = 'flex';
        if (countEl) countEl.textContent = `${selectedBankIds.size} seleccionados`;
        
        let sum = 0;
        selectedBankIds.forEach(id => {
            const bank = bankList.find(b => b.id === id);
            if (bank) sum += Math.abs(bank.amount);
        });
        
        if (sumEl) sumEl.textContent = `Total: ${formatCurrency(sum)}`;
    } else {
        bar.style.display = 'none';
    }
}

function updateMultiLinkDrawerAmount() {
    if (!drawerBankAmount) return;
    let sum = 0;
    selectedBankIds.forEach(id => {
        const bank = bankList.find(b => b.id === id);
        if (bank) sum += Math.abs(bank.amount);
    });
    drawerBankAmount.textContent = formatCurrency(sum);
    drawerBankAmount.style.color = sum > 0 ? '#f59e0b' : 'var(--text-primary)';
    
    if (drawerBankConcept) {
        drawerBankConcept.textContent = selectedBankIds.size > 0 
            ? `${selectedBankIds.size} cobros seleccionados`
            : "Haz clic en un gasto de Buddy abajo para comenzar";
    }
}

function openMultiLinkDrawer() {
    activeBankIdToLink = 'multi';
    
    if (drawerBankConcept) {
        drawerBankConcept.textContent = `Haz clic en un gasto de Buddy abajo para comenzar`;
    }
    if (drawerBankDate) {
        drawerBankDate.textContent = 'Modo Selección Múltiple Activo';
    }
    if (drawerBankLabel) {
        drawerBankLabel.textContent = 'Grupo';
        drawerBankLabel.className = 'tdc-badge desconocido';
    }
    
    updateMultiLinkDrawerAmount();

    if (filterDrawerExpenses) filterDrawerExpenses.value = '';
    if (filterDrawerExpensesAmount) filterDrawerExpensesAmount.value = '';
    filterDrawerExpConcept = '';
    filterDrawerExpAmount = '';

    populateDrawerMonthDropdown();
    const select = document.getElementById('filter-drawer-expenses-month');
    if (select) {
        if (activeMonthFilter !== 'all' && Array.from(select.options).some(opt => opt.value === activeMonthFilter)) {
            select.value = activeMonthFilter;
        } else {
            select.value = 'all';
        }
        filterDrawerExpMonth = select.value;
    } else {
        filterDrawerExpMonth = 'all';
    }

    renderDrawerExpenses();

    if (linkDrawer) linkDrawer.classList.add('open');
    if (linkDrawerOverlay) linkDrawerOverlay.style.display = 'none'; // Set display none to make overlay non-blocking
}

// Update counts and re-render workspace columns
function updateDashboard() {
    const activeExpenses = expensesList.filter(e => e.status !== 'ignored');
    const activeBank = bankList.filter(b => b.status !== 'ignored');

    const matchedCount = matchedPairs.length;
    const unmatchedExpCount = activeExpenses.filter(e => e.status === 'unmatched').length;
    const unmatchedBankCount = activeBank.filter(b => b.status === 'unmatched').length;
    
    const totalExpCount = activeExpenses.length;
    const reconciledPct = totalExpCount > 0 ? Math.round((matchedCount / totalExpCount) * 100) : 0;

    statMatchedCount.textContent = matchedCount;
    statUnmatchedExp.textContent = unmatchedExpCount;
    statUnmatchedBank.textContent = unmatchedBankCount;
    statReconciledPct.textContent = `${reconciledPct}%`;

    buildMonthFilterBar();
    renderWorkspaceLists();
    
    // Update analytics if function exists
    if (typeof renderAnalytics === 'function') {
        // Ensure globals are up to date
        window.bankList = bankList;
        window.expensesList = expensesList;
        renderAnalytics();
    }
}

// ─────────────────────────────────────────
// Month Filter Bar
// ─────────────────────────────────────────
function buildMonthFilterBar() {
    const bar = document.getElementById('month-filter-bar');
    if (!bar) return;

    // Collect all months from both lists, sorted chronologically
    const monthSet = new Set();
    [...expensesList, ...bankList].forEach(item => {
        const key = getMonthKey(item.date);
        if (key) monthSet.add(key);
    });

    const months = Array.from(monthSet).sort();

    // Reset to 'all' if current active month no longer exists
    if (activeMonthFilter !== 'all' && !months.includes(activeMonthFilter)) {
        activeMonthFilter = 'all';
    }

    bar.innerHTML = '';

    if (months.length === 0) {
        bar.style.display = 'none';
        return;
    }

    bar.style.display = 'flex';

    const label = document.createElement('label');
    label.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> Período:`;
    bar.appendChild(label);

    const pills = document.createElement('div');
    pills.className = 'month-pills';

    // "Todos" pill
    const allPill = document.createElement('button');
    allPill.className = `month-pill ${activeMonthFilter === 'all' ? 'active' : ''}`;
    allPill.textContent = 'Todos';
    allPill.onclick = () => { activeMonthFilter = 'all'; buildMonthFilterBar(); renderWorkspaceLists(); };
    pills.appendChild(allPill);

    months.forEach(m => {
        const pill = document.createElement('button');
        pill.className = `month-pill ${activeMonthFilter === m ? 'active' : ''}`;
        pill.textContent = formatMonthLabel(m);
        pill.onclick = () => { activeMonthFilter = m; buildMonthFilterBar(); renderWorkspaceLists(); };
        pills.appendChild(pill);
    });

    bar.appendChild(pills);
}

// Parse a date string like 'DD/MM/YYYY', 'YYYY-MM-DD', etc. and return 'YYYY-MM'
function getMonthKey(dateStr) {
    if (!dateStr) return null;
    const s = String(dateStr).trim();
    // Try YYYY-MM-DD
    let m = s.match(/^(\d{4})-(\d{2})/);
    if (m) return `${m[1]}-${m[2]}`;
    // Try DD/MM/YYYY
    m = s.match(/^(\d{2})[/\-](\d{2})[/\-](\d{4})$/);
    if (m) return `${m[3]}-${m[2]}`;
    // Try MM/DD/YYYY
    m = s.match(/^(\d{2})[/\-](\d{2})[/\-](\d{4})$/);
    if (m) return `${m[3]}-${m[1]}`;
    return null;
}

const MONTH_NAMES_ES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const MONTH_NAMES_FULL_ES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

function formatMonthLabel(key) {
    // key = 'YYYY-MM'
    const parts = key.split('-');
    if (parts.length < 2) return key;
    const year = parts[0];
    const monthIdx = parseInt(parts[1], 10) - 1;
    const name = MONTH_NAMES_ES[monthIdx] || parts[1];
    return `${name} ${year}`;
}

function formatMonthFull(key) {
    const parts = key.split('-');
    if (parts.length < 2) return key;
    const year = parts[0];
    const monthIdx = parseInt(parts[1], 10) - 1;
    const name = MONTH_NAMES_FULL_ES[monthIdx] || parts[1];
    return `${name} ${year}`;
}

function getDateParts(dateStr) {
    if (!dateStr) return { day: '--', month: '--' };
    const s = String(dateStr).trim();
    let day = '01';
    let monthIdx = 0;
    
    // Try YYYY-MM-DD
    let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) {
        day = m[3];
        monthIdx = parseInt(m[2], 10) - 1;
    } else {
        // Try DD/MM/YYYY
        m = s.match(/^(\d{2})[/\-](\d{2})[/\-](\d{4})/);
        if (m) {
            day = m[1];
            monthIdx = parseInt(m[2], 10) - 1;
        }
    }
    
    const monthName = MONTH_NAMES_ES[monthIdx] || 'Ene';
    return {
        day: String(day).padStart(2, '0'),
        month: monthName.toUpperCase()
    };
}

// Group an array of items by month, returning { monthKey: [items] } in sorted order
function groupByMonth(items) {
    const map = {};
    items.forEach(item => {
        const key = getMonthKey(item.date) || 'Sin Fecha';
        if (!map[key]) map[key] = [];
        map[key].push(item);
    });
    // Sort keys chronologically
    const sorted = {};
    Object.keys(map).sort().forEach(k => sorted[k] = map[k]);
    return sorted;
}

function renderWorkspaceLists() {
    // Determine showIgnoredBank programmatically based on active filter status
    showIgnoredBank = (filterBankStatus === 'ignored');

    // ── Bank Column ──
    const filteredBank = bankList.filter(b => {
        if (b.status === 'ignored' && !showIgnoredBank) {
            return false;
        }

        let matchesText = b.concept.toLowerCase().includes(filterBankText);
        
        // Check matched expense concept
        if (!matchesText && b.status === 'matched' && filterBankText) {
            const pair = matchedPairs.find(p => p.id === b.matchId);
            const exp = pair ? expensesList.find(e => e.id === pair.expenseId) : null;
            if (exp && exp.concept.toLowerCase().includes(filterBankText)) {
                matchesText = true;
            }
        }

        // Try matching by amount
        if (!matchesText && filterBankText) {
            const cleanSearch = filterBankText.replace(/[\$\€\£\sMXNmxnUSDusd\,]/g, '');
            if (cleanSearch !== '') {
                const searchAmt = parseFloat(cleanSearch);
                if (!isNaN(searchAmt)) {
                    // Exact match
                    matchesText = Math.abs(Math.abs(b.amount) - Math.abs(searchAmt)) < 0.001;
                    
                    // Also check matched expense amount
                    if (!matchesText && b.status === 'matched') {
                        const pair = matchedPairs.find(p => p.id === b.matchId);
                        const exp = pair ? expensesList.find(e => e.id === pair.expenseId) : null;
                        if (exp) {
                            matchesText = Math.abs(Math.abs(exp.amount) - Math.abs(searchAmt)) < 0.001;
                        }
                    }
                }
            }
        }

        let matchesStatus = true;
        if (filterBankStatus === 'matched') {
            matchesStatus = (b.status === 'matched' || b.status === 'partially-matched');
        } else if (filterBankStatus === 'unmatched') {
            matchesStatus = (b.status === 'unmatched');
        } else if (filterBankStatus === 'ignored') {
            matchesStatus = (b.status === 'ignored');
        }

        const monthKey = getMonthKey(b.date);
        const matchesMonth = activeMonthFilter === 'all' || monthKey === activeMonthFilter;
        return matchesText && matchesStatus && matchesMonth;
    });

    badgeBankCount.textContent = filteredBank.length;
    listBankReco.innerHTML = '';

    if (filteredBank.length === 0) {
        listBankReco.innerHTML = '<div class="small-text p-4 text-center color-muted">No se encontraron cargos.</div>';
    } else {
        const grouped = groupByMonth(filteredBank);
        Object.entries(grouped).forEach(([monthKey, items]) => {
            // ── Month group header ──
            const totalItems = items.length;
            const matchedItems = items.filter(i => i.status === 'matched').length;
            const totalAmt = items.reduce((sum, i) => sum + Math.abs(i.amount || 0), 0);

            const header = document.createElement('div');
            header.className = 'month-group-header';
            header.innerHTML = `
                <div class="month-group-label">
                    <span>${formatMonthFull(monthKey)}</span>
                    <div class="month-group-line"></div>
                </div>
                <div class="month-group-stats">
                    <span class="month-stat-chip total">${totalItems} movs.</span>
                    <span class="month-stat-chip matched">${matchedItems} conciliados</span>
                    <span class="month-stat-chip amount">${formatCurrency(totalAmt)}</span>
                </div>
            `;
            listBankReco.appendChild(header);

            // ── Items for this month ──
            items.forEach(bank => {
                const div = document.createElement('div');
                div.id = bank.id;

                const statusClass = bank.status === 'matched' 
                    ? 'status-matched' 
                    : (bank.status === 'partially-matched' ? 'status-partially-matched' : (bank.status === 'ignored' ? 'status-ignored' : 'status-unmatched'));
                
                const isSelectedClass = isMultiSelectMode && selectedBankIds.has(bank.id) ? 'is-selected' : '';
                div.className = `reco-item ${statusClass} ${isSelectedClass}`;
                
                div.onclick = () => {
                    if (isMultiSelectMode) {
                        toggleBankSelection(bank.id);
                    }
                };

                let matchText = 'SIN REGISTRO';
                let matchClass = 'unmatched';
                let matchDetailsHtml = '';
                let actionBtnHtml = '';

                if (bank.status === 'ignored') {
                    matchClass = 'ignored';
                    matchText = 'OMITIDO';
                    actionBtnHtml = `<button class="btn-action-icon restore-btn" title="Restaurar Movimiento" onclick="event.stopPropagation(); restoreTransaction('${bank.id}', 'bank');"><i class="fa-solid fa-rotate-left"></i> Restaurar</button>`;
                } else if (bank.status === 'matched' || bank.status === 'partially-matched') {
                    const pairs = matchedPairs.filter(p => p.bankId === bank.id);
                    matchClass = bank.status === 'matched' ? 'matched' : 'partial';
                    matchText = bank.status === 'matched' ? 'CONCILIADO' : 'PARCIAL';
                    
                    let detailsList = [];
                    pairs.forEach(pair => {
                        const exp = expensesList.find(e => e.id === pair.expenseId);
                        if (exp) {
                            const typeText = pair.type === 'manual' ? 'MANUAL' : (pair.type === 'rule' ? 'REGLA' : 'AUTO');
                            let expStatusBadge = '';
                            if (exp.status === 'partially-matched') {
                                const remaining = Math.abs(exp.amount) - exp.matchedAmount;
                                expStatusBadge = `<span class="item-tag" style="margin-left: 5px; color: #a855f7; border-color: rgba(168, 85, 247, 0.2); background: rgba(168, 85, 247, 0.05);">Resta Gasto: ${formatCurrency(remaining)}</span>`;
                            }
                            detailsList.push(`
                                <div class="match-info-detail" style="margin-top: 0.35rem; display: flex; justify-content: space-between; align-items: center; background: rgba(255,255,255,0.02); padding: 0.35rem 0.5rem; border-radius: var(--border-radius-sm); border: 1px solid rgba(255,255,255,0.04);">
                                    <span>
                                        <i class="fa-solid fa-check-double text-success"></i> Gasto en Buddy CSV: 
                                        <strong>${exp.concept}</strong> (${formatCurrency(exp.amount)})${expStatusBadge} - ${typeText}
                                    </span>
                                    <button class="btn-action-icon remove-link-btn" style="padding: 2px 8px; font-size: 0.75rem; border-color: rgba(239, 68, 68, 0.2); background: rgba(239, 68, 68, 0.05); color: var(--danger);" title="Desvincular" onclick="event.stopPropagation(); breakManualLink('${pair.id}');">
                                        <i class="fa-solid fa-unlink"></i> Quitar
                                    </button>
                                </div>
                            `);
                        }
                    });
                    
                    matchDetailsHtml = detailsList.join('');
                    
                    if (bank.status === 'partially-matched') {
                        const remaining = Math.abs(bank.amount) - bank.matchedAmount;
                        matchDetailsHtml += `
                            <div class="match-info-detail text-info" style="margin-top: 0.35rem; font-size: 0.75rem; background: rgba(168, 85, 247, 0.05); border: 1px dashed rgba(168, 85, 247, 0.2); padding: 0.35rem 0.5rem; border-radius: var(--border-radius-sm); color: #a855f7;">
                                <i class="fa-solid fa-circle-info"></i> Conciliado: <strong>${formatCurrency(bank.matchedAmount)}</strong> de <strong>${formatCurrency(Math.abs(bank.amount))}</strong>. Restan <strong>${formatCurrency(remaining)}</strong>.
                            </div>
                        `;
                        actionBtnHtml = `<button class="btn-action-icon add-link-btn" title="Vincular con otro Gasto" onclick="event.stopPropagation(); openLinkDrawer('${bank.id}');"><i class="fa-solid fa-link"></i> Vincular más</button>`;
                    } else {
                        actionBtnHtml = '';
                    }
                } else {
                    actionBtnHtml = `
                        <button class="btn-action-icon omit-btn" title="Omitir Movimiento" onclick="event.stopPropagation(); ignoreTransaction('${bank.id}', 'bank');"><i class="fa-solid fa-eye-slash"></i> Omitir</button>
                        <button class="btn-action-icon add-link-btn" title="Vincular con Gasto" onclick="event.stopPropagation(); openLinkDrawer('${bank.id}');"><i class="fa-solid fa-link"></i> Vincular</button>
                    `;
                }

                const dateParts = getDateParts(bank.date);

                div.innerHTML = `
                    <div class="reco-date-badge" title="Fecha: ${bank.date}">
                        <span class="badge-day">${dateParts.day}</span>
                        <span class="badge-month">${dateParts.month}</span>
                    </div>
                    <div class="reco-item-desc" style="flex-grow: 1; min-width: 0;">
                        <div class="reco-item-main-row">
                            <span class="item-concept" title="${bank.concept}">${bank.concept}</span>
                            <span class="item-amount" style="color: ${bank.amount < 0 ? 'var(--text-primary)' : 'var(--success)'}">
                                ${formatCurrency(bank.amount)}
                            </span>
                        </div>
                        <div class="item-meta">
                            <span style="font-size: 0.75rem; color: var(--text-muted);">${bank.date}</span>
                            <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;">
                                <span class="match-status-badge ${matchClass}">${matchText}</span>
                                <span class="tdc-badge ${(bank.bankLabel || 'desconocido').toLowerCase().replace(/\s+/g, '-')}">${bank.bankLabel || 'Desconocido'}</span>
                                ${actionBtnHtml}
                            </div>
                        </div>
                        ${matchDetailsHtml}
                    </div>
                `;
                listBankReco.appendChild(div);
            });
        });
    }
}

// ── Manual Linking Drawer Controls ──
const linkDrawer = document.getElementById('link-drawer');
const linkDrawerOverlay = document.getElementById('link-drawer-overlay');
const closeLinkDrawerBtn = document.getElementById('close-link-drawer-btn');
const drawerBankConcept = document.getElementById('drawer-bank-concept');
const drawerBankDate = document.getElementById('drawer-bank-date');
const drawerBankAmount = document.getElementById('drawer-bank-amount');
const filterDrawerExpenses = document.getElementById('filter-drawer-expenses');
const filterDrawerExpensesAmount = document.getElementById('filter-drawer-expenses-amount');
const drawerExpensesList = document.getElementById('drawer-expenses-list');
const drawerBankLabel = document.getElementById('drawer-bank-label');

let activeBankIdToLink = null;
let filterDrawerExpConcept = "";
let filterDrawerExpAmount = "";
let filterDrawerExpMonth = "all";

function openLinkDrawer(bankId) {
    activeBankIdToLink = bankId;
    const bank = bankList.find(b => b.id === bankId);
    if (!bank) return;

    if (drawerBankConcept) drawerBankConcept.textContent = bank.concept;
    if (drawerBankDate) drawerBankDate.textContent = bank.date;
    if (drawerBankLabel) {
        drawerBankLabel.textContent = bank.bankLabel || 'Desconocido';
        const cleanClass = (bank.bankLabel || 'desconocido').toLowerCase().replace(/\s+/g, '-');
        drawerBankLabel.className = `tdc-badge ${cleanClass}`;
    }
    if (drawerBankAmount) {
        drawerBankAmount.textContent = formatCurrency(bank.amount);
        drawerBankAmount.style.color = bank.amount < 0 ? 'var(--text-primary)' : 'var(--success)';
    }

    if (filterDrawerExpenses) filterDrawerExpenses.value = '';
    if (filterDrawerExpensesAmount) filterDrawerExpensesAmount.value = '';
    filterDrawerExpConcept = '';
    filterDrawerExpAmount = '';

    populateDrawerMonthDropdown();
    const select = document.getElementById('filter-drawer-expenses-month');
    if (select) {
        if (activeMonthFilter !== 'all' && Array.from(select.options).some(opt => opt.value === activeMonthFilter)) {
            select.value = activeMonthFilter;
        } else {
            select.value = 'all';
        }
        filterDrawerExpMonth = select.value;
    } else {
        filterDrawerExpMonth = 'all';
    }

    renderDrawerExpenses();

    if (rulesDrawer) rulesDrawer.classList.remove('open');
    if (ignoredDrawer) ignoredDrawer.classList.remove('open');
    if (linkDrawer) linkDrawer.classList.add('open');
    if (linkDrawerOverlay) linkDrawerOverlay.style.display = 'block';
}

function closeLinkDrawer() {
    if (linkDrawer) linkDrawer.classList.remove('open');
    if (linkDrawerOverlay) linkDrawerOverlay.style.display = 'none';
    
    if (activeBankIdToLink === 'multi') {
        cancelMultiSelection();
    }
    
    activeBankIdToLink = null;
}

function renderDrawerExpenses() {
    if (!drawerExpensesList) return;
    drawerExpensesList.innerHTML = '';

    const bank = bankList.find(b => b.id === activeBankIdToLink);
    const bankAbsAmt = bank ? Math.abs(bank.amount) : 0;

    const unmatched = expensesList.filter(e => {
        if (e.status === 'matched') return false;
        
        if (e.status === 'ignored' && !showIgnoredDrawer) {
            return false;
        }
        
        let matchesConcept = true;
        if (filterDrawerExpConcept) {
            matchesConcept = e.concept.toLowerCase().includes(filterDrawerExpConcept);
        }
        
        let matchesAmount = true;
        if (filterDrawerExpAmount) {
            const cleanSearch = filterDrawerExpAmount.replace(/[\$\€\£\sMXNmxnUSDusd\,]/g, '');
            if (cleanSearch !== '') {
                const searchAmt = parseFloat(cleanSearch);
                if (!isNaN(searchAmt)) {
                    // Exact match
                    matchesAmount = Math.abs(Math.abs(e.amount) - Math.abs(searchAmt)) < 0.001;
                } else {
                    matchesAmount = false;
                }
            }
        }
        
        let matchesMonth = true;
        if (filterDrawerExpMonth !== 'all') {
            matchesMonth = getMonthKey(e.date) === filterDrawerExpMonth;
        }
        
        return matchesConcept && matchesAmount && matchesMonth;
    });

    // Ordenar para priorizar el objetivo activo y luego el mes seleccionado
    unmatched.sort((a, b) => {
        if (a.id === activeGroupedExpenseId) return -1;
        if (b.id === activeGroupedExpenseId) return 1;
        
        if (a.status === 'ignored' && b.status !== 'ignored') return 1;
        if (a.status !== 'ignored' && b.status === 'ignored') return -1;
        
        if (activeMonthFilter !== 'all') {
            const aMonth = getMonthKey(a.date);
            const bMonth = getMonthKey(b.date);
            const aMatch = aMonth === activeMonthFilter;
            const bMatch = bMonth === activeMonthFilter;
            if (aMatch && !bMatch) return -1;
            if (!aMatch && bMatch) return 1;
        }
        
        return parseDateToTime(b.date) - parseDateToTime(a.date);
    });

    if (unmatched.length === 0) {
        drawerExpensesList.innerHTML = '<div class="small-text p-4 text-center color-muted">No se encontraron gastos coincidentes.</div>';
        return;
    }

    unmatched.forEach(exp => {
        const div = document.createElement('div');
        const expRemaining = Math.abs(exp.amount) - (exp.matchedAmount || 0);
        
        let sum = 0;
        let selectedItemsBreakdownHtml = '';
        selectedBankIds.forEach(id => {
            const bankItem = bankList.find(b => b.id === id);
            if (bankItem) {
                sum += Math.abs(bankItem.amount);
                selectedItemsBreakdownHtml += `
                    <div class="breakdown-item">
                        <span class="item-name" title="${bankItem.concept}">• ${bankItem.date} ${bankItem.concept}</span>
                        <span class="item-val">${formatCurrency(Math.abs(bankItem.amount))}</span>
                    </div>
                `;
            }
        });

        const isActiveTarget = isMultiSelectMode && exp.id === activeGroupedExpenseId;

        if (isActiveTarget) {
            const diff = expRemaining - sum;
            const pct = expRemaining > 0 ? Math.min(100, Math.max(0, Math.round((sum / expRemaining) * 100))) : 0;
            
            let targetClass = 'active-grouped-target';
            let matchStatusText = 'Objetivo de Match';
            let mathStatusClass = '';
            
            if (Math.abs(diff) < 0.05) {
                targetClass += ' perfect-match';
                mathStatusClass = 'perfect-match';
                matchStatusText = 'Match Perfecto';
            } else if (diff < 0) {
                targetClass += ' exceeded-match';
                mathStatusClass = 'exceeded-match';
                matchStatusText = 'Monto Excedido';
            }
            
            div.className = `reco-item ${targetClass}`;
            div.style.padding = '0.75rem';
            div.onclick = null;
            
            const isConfirmDisabled = sum === 0 ? 'disabled' : '';
            const confirmBtnText = Math.abs(diff) < 0.05 ? '<i class="fa-solid fa-circle-check"></i> Aplicar Match Perfecto' : '<i class="fa-solid fa-link"></i> Confirmar Vinculación';
            
            div.innerHTML = `
                <div class="active-grouped-header">
                    <span class="active-badge"><i class="fa-solid fa-crosshairs"></i> ${matchStatusText}</span>
                    <span class="item-amount" style="font-size: 0.95rem; color: var(--text-primary); font-weight: 700;">${formatCurrency(exp.amount)}</span>
                </div>
                
                <div class="reco-item-desc" style="width: 100%; margin-top: 0.25rem;">
                    <span class="item-concept" style="font-size: 0.85rem; font-weight: 600; white-space: normal;" title="${exp.concept}">${exp.concept}</span>
                    <span style="font-size: 0.72rem; color: var(--text-muted);">${exp.date}</span>
                </div>
                
                <div class="math-subtraction-container ${mathStatusClass}" style="width: 100%;">
                    <div class="math-line">
                        <span>Restando del Total:</span>
                        <strong>${formatCurrency(expRemaining)} - ${formatCurrency(sum)} = ${formatCurrency(Math.max(0, diff))}</strong>
                    </div>
                    
                    <div class="match-progress-bar-outer">
                        <div class="match-progress-bar-inner" style="width: ${pct}%;"></div>
                    </div>
                    
                    <div class="selected-items-breakdown">
                        ${selectedItemsBreakdownHtml || '<div class="color-muted" style="text-align: center; font-size: 0.7rem; padding: 0.25rem;">Selecciona movimientos en la lista de la izquierda</div>'}
                    </div>
                </div>
                
                <div class="active-target-actions">
                    <button class="btn-confirm-match" ${isConfirmDisabled} onclick="event.stopPropagation(); executeActiveTargetMatch('${exp.id}');">
                        ${confirmBtnText}
                    </button>
                    <button class="btn-deselect-target" onclick="event.stopPropagation(); deselectActiveTarget();">
                        Cambiar
                    </button>
                </div>
            `;
        } else {
            let statusClass = 'status-unmatched';
            let isGroupedCandidate = false;
            
            if (exp.status === 'partially-matched') {
                statusClass = 'status-partially-matched';
            } else if (exp.status === 'ignored') {
                statusClass = 'status-ignored';
            } else if (bankAbsAmt > 0 && expRemaining > bankAbsAmt + 0.05) {
                statusClass = 'status-grouped-candidate';
                isGroupedCandidate = true;
            }
            
            div.className = `reco-item ${statusClass}`;
            div.style.padding = '0.5rem 0.75rem';
            
            if (exp.status === 'ignored') {
                div.onclick = null;
                let valBoxHtml = `
                    <span class="item-amount" style="font-size: 0.85rem; color: var(--text-muted); text-decoration: line-through;">${formatCurrency(exp.amount)}</span>
                    <span class="match-status-badge ignored" style="margin-top: 2px; font-size: 0.65rem; font-weight: 700;">OMITIDO</span>
                `;
                div.innerHTML = `
                    <div class="reco-item-desc">
                        <span class="item-concept" style="font-size: 0.85rem; color: var(--text-muted);" title="${exp.concept}">${exp.concept}</span>
                        <div class="item-meta" style="font-size: 0.75rem; justify-content: space-between; align-items: center; width: 100%;">
                            <span>${exp.date}</span>
                            <button class="btn-action-icon restore-btn" style="padding: 1px 6px; font-size: 0.65rem;" title="Restaurar Gasto" onclick="event.stopPropagation(); restoreTransaction('${exp.id}', 'expense');">
                                <i class="fa-solid fa-rotate-left"></i> Restaurar
                            </button>
                        </div>
                    </div>
                    <div class="item-value-box" style="align-items: flex-end; justify-content: center;">
                        ${valBoxHtml}
                    </div>
                `;
            } else {
                div.onclick = () => selectExpenseForManualLink(exp.id);

                let valBoxHtml = `<span class="item-amount" style="font-size: 0.85rem; color: var(--text-primary);">${formatCurrency(exp.amount)}</span>`;

                if (isMultiSelectMode && sum > 0) {
                    const diff = expRemaining - sum;
                    if (Math.abs(diff) < 0.05) {
                        valBoxHtml = `
                            <span class="item-amount" style="font-size: 0.85rem; color: var(--success); font-weight: 700;">${formatCurrency(exp.amount)}</span>
                            <span class="item-tag" style="margin-top: 2px; font-size: 0.65rem; color: var(--success); border-color: rgba(16, 185, 129, 0.3); background: rgba(16, 185, 129, 0.08); max-width: 130px; font-weight: 700;">¡Match Perfecto!</span>
                        `;
                    } else if (diff > 0) {
                        valBoxHtml = `
                            <span class="item-amount" style="font-size: 0.85rem; color: var(--text-primary);">${formatCurrency(exp.amount)}</span>
                            <span class="item-tag" style="margin-top: 2px; font-size: 0.65rem; color: #a855f7; border-color: rgba(168, 85, 247, 0.2); background: rgba(168, 85, 247, 0.05); max-width: 130px;">Quedará: ${formatCurrency(diff)}</span>
                        `;
                    } else {
                        valBoxHtml = `
                            <span class="item-amount" style="font-size: 0.85rem; color: var(--danger);">${formatCurrency(exp.amount)}</span>
                            <span class="item-tag" style="margin-top: 2px; font-size: 0.65rem; color: var(--danger); border-color: rgba(239, 68, 68, 0.2); background: rgba(239, 68, 68, 0.05); max-width: 130px;">Excede: ${formatCurrency(Math.abs(diff))}</span>
                        `;
                    }
                } else {
                    if (exp.status === 'partially-matched') {
                        const remainingExp = Math.abs(exp.amount) - exp.matchedAmount;
                        valBoxHtml = `
                            <span class="item-amount" style="font-size: 0.85rem; color: var(--text-primary);">${formatCurrency(exp.amount)}</span>
                            <span class="item-tag" style="margin-top: 2px; font-size: 0.65rem; color: #a855f7; border-color: rgba(168, 85, 247, 0.2); background: rgba(168, 85, 247, 0.05); max-width: 120px;">Resta: ${formatCurrency(remainingExp)}</span>
                        `;
                    } else if (isGroupedCandidate) {
                        valBoxHtml = `
                            <span class="item-amount" style="font-size: 0.85rem; color: var(--text-primary);">${formatCurrency(exp.amount)}</span>
                            <span class="item-tag" style="margin-top: 2px; font-size: 0.65rem; color: #f59e0b; border-color: rgba(245, 158, 11, 0.2); background: rgba(245, 158, 11, 0.05); max-width: 120px;">Monto Mayor</span>
                        `;
                    }
                }

                div.innerHTML = `
                    <div class="reco-item-desc">
                        <span class="item-concept" style="font-size: 0.85rem;" title="${exp.concept}">${exp.concept}</span>
                        <div class="item-meta" style="font-size: 0.75rem; justify-content: space-between; align-items: center; width: 100%;">
                            <span>${exp.date}</span>
                            <button class="btn-action-icon omit-btn" style="padding: 1px 4px; font-size: 0.65rem;" title="Omitir Gasto" onclick="event.stopPropagation(); ignoreTransaction('${exp.id}', 'expense');">
                                <i class="fa-solid fa-eye-slash"></i> Omitir
                            </button>
                        </div>
                    </div>
                    <div class="item-value-box" style="align-items: flex-end; justify-content: center;">
                        ${valBoxHtml}
                    </div>
                `;
            }
        }
        drawerExpensesList.appendChild(div);
    });
}

function selectExpenseForManualLink(expenseId) {
    const exp = expensesList.find(e => e.id === expenseId);
    if (!exp) return;
    
    if (activeBankIdToLink === 'multi') {
        // En modo selección múltiple, al hacer clic sobre un gasto de Buddy lo marcamos como objetivo activo
        activeGroupedExpenseId = expenseId;
        renderDrawerExpenses();
        return;
    }
    
    // Normal single-link logic with smart suggestions
    const bank = bankList.find(b => b.id === activeBankIdToLink);
    if (bank) {
        const expRemaining = Math.abs(exp.amount) - (exp.matchedAmount || 0);
        const bankAmt = Math.abs(bank.amount);
        
        if (expRemaining > bankAmt + 0.05) {
            // Find similar unmatched bank transactions
            const similarBanks = bankList.filter(b => {
                if (b.id === bank.id || b.status === 'matched') return false;
                
                const shared = getSharedWords(bank.concept, b.concept);
                const isConceptSim = shared.length > 0 || areConceptsSimilar(bank.concept, b.concept);
                
                return isConceptSim;
            });
            
            if (similarBanks.length > 0) {
                let potentialSum = bankAmt;
                const banksToLink = [bank.id];
                
                for (const simBank of similarBanks) {
                    const simAmt = Math.abs(simBank.amount);
                    if (potentialSum + simAmt <= expRemaining + 0.05) {
                        potentialSum += simAmt;
                        banksToLink.push(simBank.id);
                    }
                }
                
                if (banksToLink.length > 1) {
                    const count = banksToLink.length;
                    const confirmMsg = `Encontré otros ${count - 1} movimientos similares sin conciliar en tu estado de cuenta que caben dentro del monto restante de este gasto.\n\n` +
                                       `¿Deseas vincular los ${count} movimientos en total (que suman ${formatCurrency(potentialSum)}) al gasto "${exp.concept}" de una sola vez?`;
                    
                    if (confirm(confirmMsg)) {
                        let linkCount = 0;
                        banksToLink.forEach(bId => {
                            if (exp.status !== 'matched') {
                                linkTransactions(expenseId, bId, 'manual');
                                linkCount++;
                            }
                        });
                        alert(`Se vincularon exitosamente ${linkCount} movimientos al gasto "${exp.concept}".`);
                        closeLinkDrawer();
                        updateDashboard();
                        return;
                    }
                }
            }
        }
    }

    selectedExpenseId = expenseId;
    selectedBankId = activeBankIdToLink;
    closeLinkDrawer();
    linkManually();
}

function deselectActiveTarget() {
    activeGroupedExpenseId = null;
    renderDrawerExpenses();
}

function executeActiveTargetMatch(expenseId) {
    const exp = expensesList.find(e => e.id === expenseId);
    if (!exp) return;
    
    if (selectedBankIds.size === 0) return;
    
    let linkCount = 0;
    selectedBankIds.forEach(bankId => {
        const bank = bankList.find(b => b.id === bankId);
        if (bank && bank.status !== 'matched' && exp.status !== 'matched') {
            linkTransactions(expenseId, bankId, 'manual');
            linkCount++;
        }
    });
    
    alert(`Se vincularon exitosamente ${linkCount} movimientos al gasto "${exp.concept}".`);
    
    isMultiSelectMode = false;
    selectedBankIds.clear();
    activeGroupedExpenseId = null;
    
    const btn = document.getElementById('btn-toggle-multiselect');
    const icon = document.getElementById('icon-multiselect');
    const text = document.getElementById('text-multiselect');
    if (btn) {
        btn.style.borderColor = '';
        btn.style.color = '';
        btn.style.background = '';
    }
    if (icon) icon.className = 'fa-regular fa-square-check';
    if (text) text.textContent = 'Selección Múltiple';
    
    closeLinkDrawer();
    updateSelectionBar();
    updateDashboard();
}

function populateDrawerMonthDropdown() {
    const select = document.getElementById('filter-drawer-expenses-month');
    if (!select) return;
    
    const currentVal = select.value || 'all';
    select.innerHTML = '<option value="all">Todos los meses</option>';
    
    const monthKeys = new Set();
    expensesList.forEach(exp => {
        const key = getMonthKey(exp.date);
        if (key) monthKeys.add(key);
    });
    
    const sortedKeys = Array.from(monthKeys).sort().reverse();
    sortedKeys.forEach(key => {
        const option = document.createElement('option');
        option.value = key;
        option.textContent = formatMonthFull(key);
        select.appendChild(option);
    });
    
    if (Array.from(select.options).some(opt => opt.value === currentVal)) {
        select.value = currentVal;
    } else {
        select.value = 'all';
    }
}

function breakManualLink(matchId) {
    if (confirm("¿Deseas romper el vínculo de conciliación para esta transacción bancaria?")) {
        unlinkTransactions(matchId);
        reapplyRulesAndMatches();
    }
}

// Attach functions to window so they work from innerHTML onclick attributes
window.openLinkDrawer = openLinkDrawer;
window.closeLinkDrawer = closeLinkDrawer;
window.breakManualLink = breakManualLink;
window.deselectActiveTarget = deselectActiveTarget;
window.executeActiveTargetMatch = executeActiveTargetMatch;
window.ignoreTransaction = ignoreTransaction;
window.restoreTransaction = restoreTransaction;


function getTransactionSignature(item, type) {
    if (type === 'bank') {
        return `bank|${item.date}|${item.concept}|${item.amount}|${item.bankLabel || ''}`;
    } else {
        return `expense|${item.date}|${item.concept}|${item.amount}|${item.category || ''}`;
    }
}

function loadIgnoredSignatures() {
    ignoredSignatures.clear();
    const saved = localStorage.getItem('antigravity_ignored_signatures');
    if (saved) {
        try {
            const arr = JSON.parse(saved);
            arr.forEach(sig => ignoredSignatures.add(sig));
        } catch (e) {
            console.error("Error loading ignored signatures:", e);
        }
    }
}

function saveIgnoredSignatures() {
    localStorage.setItem('antigravity_ignored_signatures', JSON.stringify([...ignoredSignatures]));
}

function ignoreTransaction(id, type) {
    let item;
    if (type === 'bank') {
        item = bankList.find(b => b.id === id);
    } else {
        item = expensesList.find(e => e.id === id);
    }
    if (!item) return;

    const sig = getTransactionSignature(item, type);
    ignoredSignatures.add(sig);
    saveIgnoredSignatures();

    // If it has matched pairs, unlink them
    const matchesToUnlink = matchedPairs.filter(p => 
        (type === 'bank' && p.bankId === id) || 
        (type === 'expense' && p.expenseId === id)
    );
    
    matchesToUnlink.forEach(p => {
        const matchIdx = matchedPairs.findIndex(m => m.id === p.id);
        if (matchIdx !== -1) {
            matchedPairs.splice(matchIdx, 1);
        }
    });

    if (matchesToUnlink.length > 0) {
        saveManualLinks();
    }

    reapplyRulesAndMatches();
    renderIgnoredList();
    renderDrawerExpenses();
}

function restoreTransaction(id, type) {
    let item;
    if (type === 'bank') {
        item = bankList.find(b => b.id === id);
    } else {
        item = expensesList.find(e => e.id === id);
    }
    if (!item) return;

    const sig = getTransactionSignature(item, type);
    ignoredSignatures.delete(sig);
    saveIgnoredSignatures();

    reapplyRulesAndMatches();
    renderIgnoredList();
}

function renderIgnoredList() {
    if (!ignoredListEl) return;
    ignoredListEl.innerHTML = '';
    
    if (ignoredCountBadge) {
        ignoredCountBadge.textContent = ignoredSignatures.size;
    }

    if (ignoredSignatures.size === 0) {
        ignoredListEl.innerHTML = '<li class="small-text p-3 text-center color-muted">No hay movimientos omitidos en este momento.</li>';
        return;
    }

    ignoredSignatures.forEach(sig => {
        const parts = sig.split('|');
        const type = parts[0]; // 'bank' or 'expense'
        const date = parts[1];
        const concept = parts[2];
        const amount = parseFloat(parts[3]) || 0;
        const extraLabel = parts[4] || ''; // bankLabel or category

        const li = document.createElement('li');
        li.className = 'rule-card-item';
        li.style.flexDirection = 'column';
        li.style.alignItems = 'stretch';
        li.style.gap = '0.35rem';
        li.style.padding = '0.65rem 0.85rem';
        
        let typeBadge = type === 'bank' 
            ? `<span class="badge" style="background: rgba(168, 85, 247, 0.15); color: #a855f7; border: 1px solid rgba(168, 85, 247, 0.25);">Banco</span>` 
            : `<span class="badge" style="background: rgba(59, 130, 246, 0.15); color: #3b82f6; border: 1px solid rgba(59, 130, 246, 0.25);">Gasto</span>`;

        let extraBadge = '';
        if (extraLabel) {
            extraBadge = `<span class="badge" style="background: rgba(255, 255, 255, 0.05); color: var(--text-secondary); border: 1px solid rgba(255,255,255,0.1); font-size: 0.65rem;">${extraLabel}</span>`;
        }

        li.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
                <div style="display: flex; gap: 0.35rem; align-items: center;">
                    ${typeBadge}
                    <span style="font-size: 0.72rem; color: var(--text-muted);">${date}</span>
                </div>
                <span style="font-weight: 700; font-size: 0.85rem; color: ${amount < 0 ? 'var(--text-primary)' : 'var(--success)'}">${formatCurrency(amount)}</span>
            </div>
            <div style="font-size: 0.78rem; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--text-primary); margin-top: 0.15rem;" title="${concept}">
                ${concept}
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; width: 100%; margin-top: 0.25rem;">
                ${extraBadge}
                <button class="btn-action-icon restore-btn" style="padding: 2px 8px; font-size: 0.65rem;" title="Restaurar Movimiento" onclick="event.stopPropagation(); restoreTransactionFromSig('${sig}');">
                    <i class="fa-solid fa-rotate-left"></i> Restaurar
                </button>
            </div>
        `;
        ignoredListEl.appendChild(li);
    });
}

function restoreTransactionFromSig(sig) {
    ignoredSignatures.delete(sig);
    saveIgnoredSignatures();

    reapplyRulesAndMatches();
    renderIgnoredList();
}

window.restoreTransactionFromSig = restoreTransactionFromSig;


function parseDateToTime(dateStr) {
    if (!dateStr) return 0;
    const s = String(dateStr).trim();
    // Try YYYY-MM-DD
    let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return new Date(m[1], m[2]-1, m[3]).getTime();
    // Try DD/MM/YYYY
    m = s.match(/^(\d{2})[/\-](\d{2})[/\-](\d{4})/);
    if (m) return new Date(m[3], m[2]-1, m[1]).getTime();
    // Try MM/DD/YYYY
    m = s.match(/^(\d{2})[/\-](\d{2})[/\-](\d{4})/);
    if (m) return new Date(m[3], m[1]-1, m[2]).getTime();
    return new Date(dateStr).getTime() || 0;
}

// Download Report compile
function downloadReconciliationReport(format) {
    if (bankList.length === 0) {
        alert("No hay movimientos bancarios cargados para exportar.");
        return;
    }

    // Sort bank list chronologically
    const sortedBank = [...bankList].sort((a, b) => parseDateToTime(a.date) - parseDateToTime(b.date));

    const mainReport = sortedBank.map(bank => {
        const pair = matchedPairs.find(p => p.bankId === bank.id);
        const exp = pair ? expensesList.find(e => e.id === pair.expenseId) : null;
        
        return {
            'Banco / TDC': bank.bankLabel || 'Desconocido',
            'Fecha Banco': bank.date,
            'Concepto Banco': bank.concept,
            'Monto Banco': bank.amount,
            '¿Está en Gasto (CSV)?': exp ? 'SÍ' : 'NO',
            'Concepto Gasto': exp ? exp.concept : '-',
            'Monto Gasto': exp ? exp.amount : 0.0,
            'Fecha Gasto': exp ? exp.date : '-',
            'Categoría': exp ? exp.category : '-',
            'Diferencia Monto': exp ? parseFloat((bank.amount - exp.amount).toFixed(2)) : bank.amount,
            'Tipo Conciliación': pair ? pair.type.toUpperCase() : 'SIN COINCIDENCIA',
            'Archivo Fuente': bank.fileName || ''
        };
    });

    const unmatchedExpenses = expensesList
        .filter(exp => exp.status !== 'matched')
        .sort((a, b) => parseDateToTime(a.date) - parseDateToTime(b.date))
        .map(exp => ({
            'Fecha Gasto': exp.date,
            'Concepto Gasto': exp.concept,
            'Monto Gasto': exp.amount,
            'Categoría': exp.category,
            'Estatus': 'No encontrado en Banco'
        }));

    const workbook = XLSX.utils.book_new();
    const wsBank = XLSX.utils.json_to_sheet(mainReport);
    XLSX.utils.book_append_sheet(workbook, wsBank, "Conciliación (Banco)");

    const fileName = `Reporte_Conciliacion_${Date.now()}.${format}`;

    if (format === 'xlsx') {
        if (unmatchedExpenses.length > 0) {
            const wsExpenses = XLSX.utils.json_to_sheet(unmatchedExpenses);
            XLSX.utils.book_append_sheet(workbook, wsExpenses, "Gastos no en Banco");
        }
        // Write XLSX with UTF-8 encoded strings
        const wboutXlsx = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const blobXlsx = new Blob([wboutXlsx], { type: 'application/octet-stream' });
        triggerDownload(blobXlsx, fileName);
    } else {
        // Generate CSV with UTF-8 BOM so Excel opens it correctly
        const csvContent = XLSX.utils.sheet_to_csv(wsBank);
        const bom = "\uFEFF";
        const blobCsv = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' });
        triggerDownload(blobCsv, fileName);
    }
}

function triggerDownload(blob, fileName) {
    const link = document.createElement('a');
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', fileName);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
}

// Normalizer: Date
function normalizeDate(raw, heuristicOrder) {
    if (raw === null || raw === undefined || String(raw).trim() === '') {
        return { cleanDate: null };
    }

    if (raw instanceof Date && !isNaN(raw.getTime())) {
        return { cleanDate: formatDateISO(raw) };
    }

    const str = String(raw).trim();

    if (/^\d{5}(\.\d+)?$/.test(str)) {
        const serial = parseFloat(str);
        const date = new Date((serial - 25569) * 86400 * 1000);
        if (!isNaN(date.getTime())) {
            return { cleanDate: formatDateISO(date) };
        }
    }

    const cleanedStr = str.replace(/[\s]/g, '');
    const parts = cleanedStr.split(/[\/\-\.]/);

    if (parts.length >= 3) {
        let day, month, year;

        if (parts[0].length === 4) {
            year = parseInt(parts[0], 10);
            month = parseInt(parts[1], 10) - 1;
            day = parseInt(parts[2], 10);
        } else if (parts[2].length === 4 || parts[2].length === 2) {
            year = parseInt(parts[2], 10);
            if (parts[2].length === 2) {
                year += year < 50 ? 2000 : 1900;
            }

            if (heuristicOrder === 'MM/DD') {
                month = parseInt(parts[0], 10) - 1;
                day = parseInt(parts[1], 10);
            } else {
                day = parseInt(parts[0], 10);
                month = parseInt(parts[1], 10) - 1;
            }
        }

        if (day > 0 && day <= 31 && month >= 0 && month < 12 && year > 1900) {
            const dateObj = new Date(year, month, day);
            if (!isNaN(dateObj.getTime())) {
                return { cleanDate: formatDateISO(dateObj) };
            }
        }
    }

    const parsedFallback = new Date(str);
    if (!isNaN(parsedFallback.getTime())) {
        return { cleanDate: formatDateISO(parsedFallback) };
    }

    return { cleanDate: null };
}

function formatDateISO(date) {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

// Normalizer: Amount
function normalizeAmount(raw) {
    if (raw === null || raw === undefined || String(raw).trim() === '') {
        return { cleanAmount: 0.0 };
    }

    if (typeof raw === 'number') {
        return { cleanAmount: raw };
    }

    let str = String(raw).trim();
    let isNegative = false;

    if (/^\(.*\)$/.test(str)) {
        isNegative = true;
        str = str.slice(1, -1);
    }

    if (str.startsWith('-') || str.endsWith('-')) {
        isNegative = true;
        str = str.replace('-', '');
    }
    
    if (str.toLowerCase().includes('cr')) {
        str = str.replace(/cr/i, '').trim();
    }

    str = str.replace(/[\$\€\£\sMXNmxnUSDusd]/g, '');

    const commaIndex = str.indexOf(',');
    const dotIndex = str.indexOf('.');

    if (commaIndex !== -1 && dotIndex !== -1) {
        if (commaIndex < dotIndex) {
            str = str.replace(/,/g, '');
        } else {
            str = str.replace(/\./g, '').replace(',', '.');
        }
    } else if (commaIndex !== -1 && dotIndex === -1) {
        const parts = str.split(',');
        if (parts.length === 2 && parts[1].length === 2) {
            str = str.replace(',', '.');
        } else {
            str = str.replace(/,/g, '');
        }
    }

    const val = parseFloat(str);
    if (isNaN(val)) {
        return { cleanAmount: NaN };
    }

    const finalVal = isNegative ? -Math.abs(val) : val;
    return { cleanAmount: finalVal };
}

// Normalizer: Concept
function normalizeConcept(raw, rawCat) {
    if (raw === null || raw === undefined || String(raw).trim() === '') {
        return { cleanConcept: '[Sin Concepto]', cleanCategory: 'Otros' };
    }

    let concept = String(raw).trim().replace(/\s+/g, ' ');
    let cleanName = concept;
    let inferredCategory = String(rawCat).trim() || 'Otros';
    let matchedRule = false;

    const activeRules = [...rulesList, ...defaultMerchantRules];
    for (const rule of activeRules) {
        const pattern = rule.pattern || new RegExp(escapeRegex(rule.bankPattern), 'i');
        if (pattern.test(concept)) {
            cleanName = rule.cleanName || rule.expPattern;
            inferredCategory = rule.category;
            matchedRule = true;
            break;
        }
    }

    if (!matchedRule) {
        cleanName = toTitleCase(cleanName);
    }

    return {
        cleanConcept: cleanName,
        cleanCategory: inferredCategory
    };
}

function detectColumnDateFormat(values) {
    let dayGreater12Count = 0;
    let totalStringDateCount = 0;
    let formatGuess = 'DD/MM';

    values.forEach(val => {
        if (val instanceof Date) return;
        const str = String(val).trim();
        const parts = str.split(/[\/\-\.]/);
        if (parts.length >= 2) {
            const first = parseInt(parts[0], 10);
            const second = parseInt(parts[1], 10);
            
            if (!isNaN(first) && !isNaN(second)) {
                totalStringDateCount++;
                if (first > 12 && second <= 12) {
                    dayGreater12Count++;
                } else if (second > 12 && first <= 12) {
                    dayGreater12Count--;
                }
            }
        }
    });

    if (totalStringDateCount > 0) {
        if (dayGreater12Count > 0) formatGuess = 'DD/MM';
        else if (dayGreater12Count < 0) formatGuess = 'MM/DD';
    }
    return formatGuess;
}

// Helpers & Utilities
function toTitleCase(str) {
    return str.toLowerCase().split(' ').map(word => {
        return word.charAt(0).toUpperCase() + word.slice(1);
    }).join(' ');
}

function escapeRegex(string) {
    return string.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
}

function areConceptsSimilar(c1, c2) {
    const norm1 = c1.toLowerCase().replace(/[^a-z0-9]/g, '');
    const norm2 = c2.toLowerCase().replace(/[^a-z0-9]/g, '');
    return norm1.includes(norm2) || norm2.includes(norm1);
}

function getSharedWords(c1, c2) {
    const stopWords = new Set(['de', 'del', 'el', 'la', 'en', 'para', 'con', 'por', 'un', 'una', 'y', 'o', 'las', 'los', 'sus', 'inc']);
    const getWords = (str) => String(str).toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s]/g, '')
        .split(/\s+/)
        .filter(w => w.length > 2 && !stopWords.has(w));
    
    const w1 = getWords(c1);
    const w2 = getWords(c2);
    
    return w1.filter(w => w2.includes(w));
}

function getDateDiffDays(d1Str, d2Str) {
    const t1 = new Date(d1Str).getTime();
    const t2 = new Date(d2Str).getTime();
    if (isNaN(t1) || isNaN(t2)) return 999;
    return Math.abs(t1 - t2) / (1000 * 60 * 60 * 24);
}

function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

function formatCurrency(val) {
    return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN'
    }).format(val);
}

// Workspace State Persistence
function saveWorkspaceState() {
    try {
        const state = {
            expensesList,
            bankList,
            matchedPairs,
            tempExpensesRaw,
            tempBankRaw,
            tempExpHeaders,
            tempBankHeaders,
            tempExpMapping,
            tempBankMapping,
            bankType: bankTypeSelect ? bankTypeSelect.value : 'auto',
            accumulateBank: document.getElementById('accumulate-bank-files')?.checked || false,
            nameExpensesText: nameExpenses ? nameExpenses.textContent : '',
            sizeExpensesText: sizeExpenses ? sizeExpenses.textContent : '',
            nameBankText: nameBank ? nameBank.textContent : '',
            sizeBankText: sizeBank ? sizeBank.textContent : '',
            nameBankNamesAttr: nameBank ? nameBank.getAttribute('data-names') : '',
            nameBankSizeAttr: nameBank ? nameBank.getAttribute('data-size') : '',
            filterBankStatus,
            showIgnoredBank,
            showIgnoredDrawer
        };
        localStorage.setItem('antigravity_workspace_state', JSON.stringify(state));
    } catch (e) {
        console.error("Error saving workspace state:", e);
    }
}

function loadWorkspaceState() {
    const saved = localStorage.getItem('antigravity_workspace_state');
    if (!saved) return;

    try {
        const state = JSON.parse(saved);
        
        // Restore settings and filters first
        showIgnoredBank = state.showIgnoredBank || false;
        showIgnoredDrawer = state.showIgnoredDrawer || false;
        filterBankStatus = state.filterBankStatus || (showIgnoredBank ? 'ignored' : 'all');
        
        if (filterBankStatusEl) {
            filterBankStatusEl.value = filterBankStatus;
        }
        
        const chkShowIgnoredDrawer = document.getElementById('chk-show-ignored-drawer');
        if (chkShowIgnoredDrawer) chkShowIgnoredDrawer.checked = showIgnoredDrawer;

        if (bankTypeSelect) bankTypeSelect.value = state.bankType || 'auto';
        const chkAccumulate = document.getElementById('accumulate-bank-files');
        if (chkAccumulate) chkAccumulate.checked = state.accumulateBank || false;

        // If both lists are empty, stop here
        if ((!state.bankList || state.bankList.length === 0) && (!state.expensesList || state.expensesList.length === 0)) return;

        expensesList = state.expensesList || [];
        bankList = state.bankList || [];
        matchedPairs = state.matchedPairs || [];
        window.bankList = bankList;
        window.expensesList = expensesList;
        tempExpensesRaw = state.tempExpensesRaw || [];
        tempBankRaw = state.tempBankRaw || [];
        tempExpHeaders = state.tempExpHeaders || [];
        tempBankHeaders = state.tempBankHeaders || [];
        tempExpMapping = state.tempExpMapping || { date: -1, concept: -1, amount: -1 };
        tempBankMapping = state.tempBankMapping || { date: -1, concept: -1, amount: -1 };

        // Restore file info bars
        if (nameExpenses && state.nameExpensesText) {
            nameExpenses.textContent = state.nameExpensesText;
            sizeExpenses.textContent = state.sizeExpensesText;
            dropZoneExp.style.display = 'none';
            infoExpenses.style.display = 'flex';
        }
        if (nameBank && state.nameBankText) {
            nameBank.textContent = state.nameBankText;
            sizeBank.textContent = state.sizeBankText;
            nameBank.setAttribute('data-names', state.nameBankNamesAttr || '');
            nameBank.setAttribute('data-size', state.nameBankSizeAttr || '0');
            dropZoneBank.style.display = 'none';
            infoBank.style.display = 'flex';
        }

        // Show dashboard
        stepResults.style.display = 'block';
        updateDashboard();
        console.log("[WORKSPACE] Restored workspace state from localStorage.");
    } catch (e) {
        console.error("Error loading workspace state:", e);
    }
}

// Config Export / Import
function exportConfiguration() {
    const config = {
        ignoredSignatures: Array.from(ignoredSignatures),
        rulesList: rulesList
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(config, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "antigravity_config.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
}

function triggerImportConfig() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const config = JSON.parse(evt.target.result);
                
                if (config.ignoredSignatures) {
                    ignoredSignatures.clear();
                    config.ignoredSignatures.forEach(sig => ignoredSignatures.add(sig));
                    saveIgnoredSignatures();
                }
                if (config.rulesList) {
                    rulesList = config.rulesList;
                    saveRules();
                    renderRulesList();
                }
                
                alert("¡Configuración importada con éxito!");
                
                // Refresh list and state
                reapplyRulesAndMatches();
                renderIgnoredList();
            } catch (err) {
                console.error("Error parsing config file:", err);
                alert("Error al importar la configuración. Verifica que sea un archivo válido.");
            }
        };
        reader.readAsText(file);
    };
    input.click();
}

window.exportConfiguration = exportConfiguration;
window.triggerImportConfig = triggerImportConfig;

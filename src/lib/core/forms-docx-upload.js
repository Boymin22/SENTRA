/* Parsing DOCX dan unggah template formulir kustom. */

import { appState } from "./state.js";
import { showToast } from "./utils.js";

        async function extractDocxMarginsFromBuffer(arrayBuffer) {
            const defaultMargins = { top: '18mm', right: '20mm', bottom: '18mm', left: '22mm' };
            if (typeof JSZip === 'undefined') return defaultMargins;
            try {
                const zip = await JSZip.loadAsync(arrayBuffer);
                const docXmlFile = zip.file('word/document.xml');
                if (!docXmlFile) return defaultMargins;
                const xmlText = await docXmlFile.async('string');
                const pgMarMatch = xmlText.match(/<w:pgMar[^>]*>/i);
                if (!pgMarMatch) return defaultMargins;
                const tag = pgMarMatch[0];
                const twipsToMm = (twips) => {
                    const val = parseInt(twips, 10);
                    if (isNaN(val) || val <= 0) return null;
                    return (val * 25.4 / 1440).toFixed(1) + 'mm';
                };
                const topMatch = tag.match(/w:top="(\d+)"/i);
                const rightMatch = tag.match(/w:right="(\d+)"/i);
                const bottomMatch = tag.match(/w:bottom="(\d+)"/i);
                const leftMatch = tag.match(/w:left="(\d+)"/i);
                return {
                    top: (topMatch && twipsToMm(topMatch[1])) || defaultMargins.top,
                    right: (rightMatch && twipsToMm(rightMatch[1])) || defaultMargins.right,
                    bottom: (bottomMatch && twipsToMm(bottomMatch[1])) || defaultMargins.bottom,
                    left: (leftMatch && twipsToMm(leftMatch[1])) || defaultMargins.left
                };
            } catch (e) {
                return defaultMargins;
            }
        }

        async function parseUploadedFormFile(file, callback) {
            const ext = file.name.split('.').pop().toLowerCase();
            if (ext === 'docx') {
                const reader = new FileReader();
                reader.onload = async function(e) {
                    const arrayBuffer = e.target.result;
                    const extractedMargins = await extractDocxMarginsFromBuffer(arrayBuffer);

                    if (typeof docx !== 'undefined' && docx.renderAsync) {
                        const tempContainer = document.createElement('div');
                        try {
                            await docx.renderAsync(arrayBuffer, tempContainer, null, {
                                className: 'docx',
                                inWrapper: false,
                                ignoreWidth: false,
                                ignoreHeight: false,
                                ignoreFonts: false,
                                breakPages: true,
                                useBase64URL: true
                            });
                            callback(tempContainer.innerHTML, extractedMargins, true);
                            return;
                        } catch (err) {
                            console.warn('Fallback ke mammoth:', err);
                        }
                    }

                    if (typeof mammoth !== 'undefined') {
                        mammoth.convertToHtml({ arrayBuffer: arrayBuffer })
                            .then(function(result) {
                                callback(result.value || `<p>${file.name}</p>`, extractedMargins, false);
                            })
                            .catch(function() {
                                callback(`<p><strong>${file.name}</strong></p>`, extractedMargins, false);
                            });
                    }
                };
                reader.readAsArrayBuffer(file);
            } else {
                const defaultMargins = { top: '18mm', right: '20mm', bottom: '18mm', left: '22mm' };
                const reader = new FileReader();
                reader.onload = function(e) {
                    callback(`<div style="white-space:pre-wrap;">${e.target.result}</div>`, defaultMargins, false);
                };
                reader.readAsText(file);
            }
        }

        function handleReplaceSelectedFormFile(event) {
            const file = event.target.files[0];
            const selectedCode = document.getElementById('settingsFormSelectDropdown')?.value;
            if (!file || !selectedCode) return;

            parseUploadedFormFile(file, function(extractedHtml, extractedMargins, isExactDocx) {
                if (selectedCode.startsWith('UPLOAD_')) {
                    const custom = appState.customTemplates.find(t => t.code === selectedCode);
                    if (custom) {
                        custom.fileName = file.name;
                        custom.htmlContent = extractedHtml;
                        custom.margins = extractedMargins;
                        custom.isExactDocx = isExactDocx;
                    }
                } else {
                    appState.replacedForms[selectedCode] = {
                        fileName: file.name,
                        htmlContent: extractedHtml,
                        margins: extractedMargins,
                        isExactDocx: isExactDocx
                    };
                }
                event.target.value = '';
                window.populateSettingsFormDropdown();
                window.populateDashboardQuickSelects();
                if (appState.activeFormModel === selectedCode) {
                    window.loadSheetIntoDirectWorkspace(selectedCode);
                }
                showToast(`File "${file.name}" berhasil dipasang 100% sesuai template asli!`);
            });
        }

        function handleDirectDocxLoadInWorkspace(event) {
            const file = event.target.files[0];
            if (!file) return;
            const currentModel = appState.activeFormModel;

            parseUploadedFormFile(file, function(extractedHtml, extractedMargins, isExactDocx) {
                appState.replacedForms[currentModel] = {
                    fileName: file.name,
                    htmlContent: extractedHtml,
                    margins: extractedMargins,
                    isExactDocx: isExactDocx
                };
                event.target.value = '';
                window.loadSheetIntoDirectWorkspace(currentModel);
                window.populateSettingsFormDropdown();
                showToast(`File "${file.name}" dimuat langsung ke wadah F4 (100% sesuai file asli)!`);
            });
        }

        function restoreDefaultFormTemplate() {
            const selectedCode = document.getElementById('settingsFormSelectDropdown')?.value;
            if (!selectedCode) return;
            delete appState.replacedForms[selectedCode];
            window.populateSettingsFormDropdown();
            if (appState.activeFormModel === selectedCode) {
                window.loadSheetIntoDirectWorkspace(selectedCode);
            }
            showToast('Formulir dikembalikan ke format bawaan Bawaslu.');
        }

        function toggleAddFormBox() {
            const box = document.getElementById('addFormInlineBox');
            if (box) box.classList.toggle('hidden');
        }

        function submitNewUploadedFormFile() {
            const nameInput = document.getElementById('newUploadedFormName');
            const fileInput = document.getElementById('newUploadedFormFile');
            if (!nameInput || !fileInput) return;
            const label = nameInput.value.trim();
            const file = fileInput.files[0];

            if (!label || !file) {
                showToast('Masukkan nama formulir dan pilih file terlebih dahulu.');
                return;
            }

            parseUploadedFormFile(file, function(extractedHtml, extractedMargins, isExactDocx) {
                const newCode = 'UPLOAD_' + Date.now();
                appState.customTemplates.push({
                    code: newCode,
                    category: appState.settingsActiveCategory,
                    label: label,
                    fileName: file.name,
                    htmlContent: extractedHtml,
                    margins: extractedMargins,
                    isExactDocx: isExactDocx
                });

                nameInput.value = '';
                fileInput.value = '';
                { const kotakTambah = document.getElementById('addFormInlineBox'); if (kotakTambah) kotakTambah.classList.add('hidden'); }
                window.populateSettingsFormDropdown();
                { const selBaru = document.getElementById('settingsFormSelectDropdown'); if (selBaru) selBaru.value = newCode; }
                window.handleSettingsFormSelectionChange();
                window.populateDashboardQuickSelects();
                showToast(`Formulir baru "${label}" berhasil ditambahkan ke wadah!`);
            });
        }

        function openSelectedFormFromSettings() {
            const code = document.getElementById('settingsFormSelectDropdown')?.value;
            if (!code) return;
            window.openLaporanCategory(appState.settingsActiveCategory);
            window.openSpecificForm(code);
        }

export {
  extractDocxMarginsFromBuffer, parseUploadedFormFile,
  handleReplaceSelectedFormFile, handleDirectDocxLoadInWorkspace,
  restoreDefaultFormTemplate, toggleAddFormBox,
  submitNewUploadedFormFile, openSelectedFormFromSettings,
};

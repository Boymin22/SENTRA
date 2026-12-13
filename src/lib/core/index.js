/**
 * Entry bundle SENTRA core.
 *
 * Seluruh logika aplikasi kini hidup di modul-modul kecil di folder ini.
 * index.js hanya mengimpor modul tersebut lalu menempelkan simbol publiknya
 * ke window, meniru perilaku skrip klasik lama. Dengan begitu inline handler
 * (onclick/onchange) di sentra-markup.ts dan app-bridge.js tetap menemukan
 * fungsi yang sama.
 */

import * as state from "./state.js";
import * as psppData from "./pspp-data.js";
import * as domInput from "./dom-input.js";
import * as dstBehaviors from "./dst-behaviors.js";
import * as tableBehaviors from "./table-behaviors.js";
import * as evidenceStamp from "./evidence-stamp.js";
import * as formsModelB from "./forms-model-b.js";
import * as formsDocxUpload from "./forms-docx-upload.js";
import * as psppRender from "./pspp-render.js";
import * as psppHost from "./pspp-host.js";
import * as sheetWorkspace from "./sheet-workspace.js";
import * as formsInput from "./forms-input.js";
import * as formsTableEditor from "./forms-table-editor.js";
import * as psppLabels from "./pspp-labels.js";
import * as formsFlow from "./forms-flow.js";
import * as archive from "./archive.js";
import * as archivePreview from "./archive-preview.js";
import * as archiveFilePicker from "./archive-file-picker.js";
import * as dashboard from "./dashboard.js";
import * as printPreview from "./print-preview.js";
import * as printPersonTable from "./print-person-table.js";
import * as printCetakSelector from "./print-cetak-selector.js";
import * as pdfExport from "./pdf-export.js";
import * as pdfBulk from "./pdf-bulk.js";
import * as modelsNav from "./models-nav.js";
import * as settingsStaff from "./settings-staff.js";
import * as settingsLogin from "./settings-login.js";
import * as loginBackground from "./login-background.js";
import * as bootstrap from "./bootstrap.js";
import { esc, v, showToast } from "./utils.js";

// Jangan menimpa properti bawaan window yang sensitif.
const RESERVED_WINDOW_KEYS = new Set([
  "window",
  "document",
  "globalThis",
  "self",
  "top",
  "parent",
  "frames",
  "location",
  "history",
  "navigator",
  "screen",
  "name",
  "status",
  "length",
  "closed",
  "opener",
  "event",
  "external",
]);

/**
 * Nama yang sengaja di-assign langsung ke window oleh modul (state global
 * yang bisa diganti saat runtime). Export lexical dengan nama yang sama
 * tidak boleh menimpanya.
 */
const DIRECT_WINDOW_ASSIGNMENTS = new Set([
  "__hapusBarisPrintBound",
  "__sentraActiveLoginBgId",
  "__sentraEditingArchiveId",
  "__sentraLastEditorSnapshot",
  "__sentraLoginBgPhotos",
  "__sentraLoginBgTimer",
  "appState",
  "saveDirectWorkspaceSheetToArchive",
]);

const INTERNAL_EXPORTS = new Set([
  "setUnduhanMassalAktif",
  "setToggleAttachedImagesOnSheet",
  "setSyncEvidenceImagesToFields",
]);

const globals = {
  ...state,
  ...psppData,
  ...domInput,
  ...dstBehaviors,
  ...tableBehaviors,
  ...evidenceStamp,
  ...formsModelB,
  ...formsDocxUpload,
  ...psppRender,
  ...psppHost,
  ...sheetWorkspace,
  ...formsInput,
  ...formsTableEditor,
  ...psppLabels,
  ...formsFlow,
  ...archive,
  ...archivePreview,
  ...archiveFilePicker,
  ...dashboard,
  ...printPreview,
  ...printPersonTable,
  ...printCetakSelector,
  ...pdfExport,
  ...pdfBulk,
  ...modelsNav,
  ...settingsStaff,
  ...settingsLogin,
  ...loginBackground,
  ...bootstrap,
  esc,
  v,
  showToast,
};

for (const [name, value] of Object.entries(globals)) {
  if (
    !name ||
    name === "default" ||
    RESERVED_WINDOW_KEYS.has(name) ||
    DIRECT_WINDOW_ASSIGNMENTS.has(name) ||
    INTERNAL_EXPORTS.has(name)
  ) {
    continue;
  }
  window[name] = value;
}

# Third-party software notices

## ExcelJS

The file `js/exceljs.min.js` bundles ExcelJS 4.4.0 for browser use. It is distributed under the MIT License; the license text is included in `licenses-exceljs.txt`.

The bundle is unmodified and retains its upstream header.

## PDF report generation

- `js/jspdf.umd.min.js` bundles jsPDF 4.2.1 under the MIT License (`licenses-jspdf.txt`).
- `js/jspdf.plugin.autotable.min.js` bundles jsPDF-AutoTable 5.0.8 under the MIT License (`licenses-jspdf-autotable.txt`).
- `js/excabase-report-fonts.js` embeds the Tinos Regular and Bold font data, licensed under SIL Open Font License 1.1 (`assets/fonts/OFL-Tinos.txt`).

The browser bundles and embedded font data are stored locally so PDF generation does not depend on a runtime CDN or font fetch. The PDF generator uses the saved active-project results and does not change calculation or storage data.

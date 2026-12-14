/* Read-only Excel exports built from saved EXCABASE inputs and results. */
(function () {
    "use strict";

    const names = { excavator: "Excavator", dumptruck: "Dump Truck", wheelloader: "Wheel Loader", motorgrader: "Motor Grader", bulldozer: "Bulldozer", compactor: "Compactor" };
    const labels = {
        bucket: ["Kapasitas bucket", "m³"], fillFactor: ["Bucket fill factor", ""], cycleTime: ["Waktu siklus", "detik"], efficiency: ["Efisiensi kerja", ""], workingHours: ["Jam kerja per hari", "jam"],
        truckCapacity: ["Kapasitas bak", "m³"], truckCycleTime: ["Waktu siklus total", "menit"], truckEfficiency: ["Efisiensi kerja", ""], truckWorkingHours: ["Jam kerja per hari", "jam"],
        loaderBucket: ["Kapasitas bucket", "m³"], loaderFillFactor: ["Bucket fill factor", ""], loaderCycleTime: ["Waktu siklus", "detik"], loaderEfficiency: ["Efisiensi kerja", ""], loaderWorkingHours: ["Jam kerja per hari", "jam"],
        graderWidth: ["Lebar efektif blade", "m"], graderSpeed: ["Kecepatan grading", "km/jam"], graderEfficiency: ["Efisiensi kerja", ""], graderPasses: ["Jumlah lintasan", "lintasan"], graderThickness: ["Tebal lapisan material lepas", "m"], graderWorkingHours: ["Jam kerja per hari", "jam"],
        dozerCapacity: ["Kapasitas blade", "m³"], dozerFillFactor: ["Blade fill factor", ""], dozerCycleTime: ["Waktu siklus", "detik"], dozerEfficiency: ["Efisiensi kerja", ""], dozerWorkingHours: ["Jam kerja per hari", "jam"],
        compactorWidth: ["Lebar efektif pemadatan", "m"], compactorSpeed: ["Kecepatan pemadatan", "km/jam"], compactorEfficiency: ["Efisiensi kerja", ""], compactorPasses: ["Jumlah lintasan", "lintasan"], compactorThickness: ["Tebal akhir lapisan", "m"], compactorWorkingHours: ["Jam kerja per hari", "jam"]
    };
    const fieldId = {
        excavator: { volume: "bucket", factor: "fillFactor", time: "cycleTime", efficiency: "efficiency", hours: "workingHours" },
        dumptruck: { volume: "truckCapacity", time: "truckCycleTime", efficiency: "truckEfficiency", hours: "truckWorkingHours" },
        wheelloader: { volume: "loaderBucket", factor: "loaderFillFactor", time: "loaderCycleTime", efficiency: "loaderEfficiency", hours: "loaderWorkingHours" },
        bulldozer: { volume: "dozerCapacity", factor: "dozerFillFactor", time: "dozerCycleTime", efficiency: "dozerEfficiency", hours: "dozerWorkingHours" },
        motorgrader: { width: "graderWidth", speed: "graderSpeed", efficiency: "graderEfficiency", passes: "graderPasses", thickness: "graderThickness", hours: "graderWorkingHours" },
        compactor: { width: "compactorWidth", speed: "compactorSpeed", efficiency: "compactorEfficiency", passes: "compactorPasses", thickness: "compactorThickness", hours: "compactorWorkingHours" }
    };
    const formulas = {
        excavator: "Q = (V × FF × 3600 × E) / CT; Qharian = Q × H", dumptruck: "Q = (Kapasitas × 60 × E) / Waktu siklus; Qharian = Q × H",
        wheelloader: "Q = (V × FF × 3600 × E) / CT; Qharian = Q × H", bulldozer: "Q = (Vb × FF × 3600 × E) / CT; Qharian = Q × H",
        motorgrader: "Q = (L × V × 1000 × E / N) × Tebal lapisan; Qharian = Q × H", compactor: "Q = (L × V × 1000 × E / N) × Tebal lapisan; Qharian = Q × H"
    };
    const standardColumns = ["Parameter", "Nilai", "Satuan", "Tahap / rumus / catatan"];
    const read = (key, fallback = null) => { try { return JSON.parse(localStorage.getItem(key) || "null") ?? fallback; } catch { return fallback; } };
    const activeProject = () => read("excabase_active_project");
    const fromProject = () => new URLSearchParams(location.search).get("fromProject") === "1";
    const esc = value => String(value || "EXCABASE").replace(/[\\/:*?"<>|]/g, "-").trim().slice(0, 80) || "EXCABASE";
    const numberOrText = value => value !== "" && value !== null && value !== undefined && Number.isFinite(Number(value)) ? Number(value) : value;
    function pair(label, value, unit = "", note = "", kind = "data", formula = null) {
        const row = [label, numberOrText(value), unit, note]; row.kind = kind; row.formula = formula; return row;
    }
    function formulaCell(formula, result, kind = "formula") { return { formula, result: Number.isFinite(Number(result)) ? Number(result) : 0, kind }; }
    function sheet(title, rows, columns = standardColumns, formats = {}) { return { title, rows, columns, formats }; }
    function projectRows(project) { return [pair("Nama proyek", project?.name), pair("ID proyek", project?.id), pair("Lokasi", project?.location), pair("Jenis pekerjaan", project?.workType), pair("Status", project?.status), pair("Volume proyek", project?.soilVolumeBCM, "BCM"), pair("Target durasi", project?.targetDays, "hari"), pair("Jam kerja", project?.workHoursPerDay, "jam/hari")]; }
    function uniqueSheetName(title, used) {
        const base = String(title || "Sheet").replace(/[\\/*?:\[\]]/g, "-").slice(0, 31) || "Sheet";
        let name = base; let suffix = 2;
        while (used.has(name.toLowerCase())) { const ending = " (" + suffix++ + ")"; name = base.slice(0, 31 - ending.length) + ending; }
        used.add(name.toLowerCase()); return name;
    }
    function excelNumFmt(unit, label) {
        if (unit === "Rp" || /biaya|tarif/i.test(label || "")) return '"Rp" #,##0;[Red]-"Rp" #,##0';
        if (unit === "%") return '0.00"%"';
        if (/unit|lintasan/i.test(unit || "")) return "#,##0";
        return "#,##0.00;[Red]-#,##0.00";
    }
    function makeFormula(formula, result) { return { formula, result: Number.isFinite(Number(result)) ? Number(result) : 0 }; }
    function applyCellStyle(cell, fill, bold = false, color = "243447") {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF" + fill } };
        cell.font = { name: "Aptos", size: 10, bold, color: { argb: "FF" + color } };
        cell.alignment = { vertical: "top", wrapText: true };
        cell.border = { top: { style: "thin", color: { argb: "FFD7DEE7" } }, left: { style: "thin", color: { argb: "FFD7DEE7" } }, bottom: { style: "thin", color: { argb: "FFD7DEE7" } }, right: { style: "thin", color: { argb: "FFD7DEE7" } } };
    }
    function formulaValue(value, row, refs) {
        if (value && typeof value === "object" && value.formula) return makeFormula(value.formula, value.result);
        if (row.formula && row.formula instanceof Function && typeof value === "number") return makeFormula(row.formula(refs), value);
        return value === undefined || value === null ? "—" : value;
    }
    function textForWidth(value) {
        if (value && typeof value === "object") return value.formula ? "=" + value.formula : String(value.result ?? "");
        return String(value ?? "");
    }
    function rowKind(row) { return row?.kind || "data"; }
    function buildWorksheet(workbook, spec, meta, usedNames) {
        const name = uniqueSheetName(spec.title, usedNames);
        const ws = workbook.addWorksheet(name, { views: [{ state: "frozen", ySplit: 4 }] });
        const cols = spec.columns || standardColumns; const colCount = cols.length;
        ws.mergeCells(1, 1, 1, colCount); ws.mergeCells(2, 1, 2, colCount);
        const titleRow = ws.getRow(1); titleRow.height = 32; titleRow.getCell(1).value = "EXCABASE  |  " + spec.title.toUpperCase();
        titleRow.getCell(1).font = { name: "Aptos Display", size: 17, bold: true, color: { argb: "FFFFFFFF" } };
        titleRow.getCell(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF17324D" } };
        titleRow.getCell(1).alignment = { vertical: "middle", horizontal: "left", indent: 1 };
        titleRow.getCell(1).border = { bottom: { style: "medium", color: { argb: "FFEAB308" } } };
        const subtitle = [meta?.project?.name, meta?.project?.location, meta?.calculationType || spec.title, "Diekspor " + meta.exportedAt].filter(Boolean).join("  |  ");
        const subRow = ws.getRow(2); subRow.height = 23; subRow.getCell(1).value = subtitle;
        subRow.getCell(1).font = { name: "Aptos", size: 10, color: { argb: "FF475569" }, italic: true };
        subRow.getCell(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF1F4F8" } };
        subRow.getCell(1).alignment = { vertical: "middle", horizontal: "left", indent: 1, wrapText: true };
        ws.getRow(3).height = 8;
        const header = ws.getRow(4); header.height = 25;
        cols.forEach((text, index) => { const cell = header.getCell(index + 1); cell.value = text; applyCellStyle(cell, "17324D", true, "FFFFFF"); cell.alignment = { vertical: "middle", horizontal: index === 0 ? "left" : "center", wrapText: true }; cell.border.bottom = { style: "medium", color: { argb: "FFEAB308" } }; });
        const refRows = Object.create(null); const scopedRefRows = Object.create(null);
        (spec.rows || []).forEach((rowData, rowIndex) => {
            const rowNum = rowIndex + 5; const isPair = Array.isArray(rowData) && rowData.length === 4 && typeof rowData[0] === "string";
            const vals = isPair ? rowData : rowData;
            const refs = rowData.scope ? (scopedRefRows[rowData.scope] ||= Object.create(null)) : refRows;
            if (isPair && !refs[rowData[0]]) refs[rowData[0]] = rowNum;
            const row = ws.getRow(rowNum); const kind = isPair ? rowKind(rowData) : (rowData.kind || "data");
            vals.forEach((raw, colIndex) => {
                const cell = row.getCell(colIndex + 1);
                const value = formulaValue(raw, rowData, refs);
                cell.value = value;
                const cellKind = raw && typeof raw === "object" && raw.kind ? raw.kind : kind;
                const fill = cellKind === "input" ? "FFF4CC" : cellKind === "formula" ? "E8EEF5" : cellKind === "result" ? "FFE58A" : cellKind === "section" ? "DCE5EF" : (rowIndex % 2 ? "F5F7FA" : "FFFFFF");
                applyCellStyle(cell, fill, cellKind === "result" || cellKind === "section", "243447");
                if (colIndex === 1 && typeof raw === "number" && isPair) cell.numFmt = excelNumFmt(rowData[2], rowData[0]);
                else if (spec.formats?.[colIndex]) cell.numFmt = spec.formats[colIndex];
                cell.alignment = { vertical: "top", horizontal: colIndex === 1 && typeof value === "number" ? "right" : "left", wrapText: true };
            });
            const maxLines = vals.reduce((max, value) => Math.max(max, textForWidth(value).split(/\r?\n/).length), 1);
            const noteValue = vals.length >= 4 ? vals[3] : "";
            const roughWrap = vals.reduce((max, value, index) => Math.max(max, Math.ceil(textForWidth(value).length / (index === 3 ? 76 : index === 0 ? 34 : 22))), maxLines);
            row.height = Math.min(120, Math.max(kind === "section" ? 22 : 20, 15 * Math.max(roughWrap, maxLines), String(noteValue || "").length > 130 ? 48 : 0));
            if (kind === "result") row.eachCell(cell => { cell.border = { ...cell.border, top: { style: "thin", color: { argb: "FFEAB308" } }, bottom: { style: "thin", color: { argb: "FFEAB308" } } }; });
        });
        const widths = cols.map((heading, colIndex) => {
            const max = Math.max(String(heading).length, ...(spec.rows || []).map(row => Math.min(90, textForWidth(row[colIndex]).length)));
            return Math.max(13, Math.min(colIndex === 3 ? 78 : colIndex === 0 ? 38 : 28, max + 3));
        });
        cols.forEach((_, index) => { ws.getColumn(index + 1).width = widths[index]; });
        ws.properties.defaultRowHeight = 20;
        ws.pageSetup = { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 9, margins: { left: 0.25, right: 0.25, top: 0.5, bottom: 0.5, header: 0.2, footer: 0.2 } };
        ws.headerFooter.oddFooter = "&LEXCABASE&RHalaman &P dari &N";
        return { ws, name, rowRefs: refRows };
    }
    async function workbook(specs, filename, status, meta = {}) {
        if (!window.ExcelJS) throw new Error("Komponen Excel belum termuat. Muat ulang halaman dan coba kembali.");
        const available = specs.filter(item => item && item.rows?.length);
        if (!available.length) throw new Error("Belum ada hasil perhitungan tersimpan yang dapat diekspor.");
        const wb = new ExcelJS.Workbook(); wb.creator = "EXCABASE"; wb.subject = "Hasil perhitungan teknik sipil"; wb.title = filename; wb.created = new Date();
        wb.calcProperties.fullCalcOnLoad = true;
        const used = new Set(); const exportMeta = { ...meta, exportedAt: new Date().toLocaleString("id-ID") };
        available.forEach(spec => { buildWorksheet(wb, spec, exportMeta, used); });
        const buffer = await wb.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
        const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = esc(filename) + ".xlsx"; anchor.style.display = "none";
        document.body.appendChild(anchor); anchor.click(); anchor.remove(); setTimeout(() => URL.revokeObjectURL(url), 1500);
        if (status) status.textContent = "File Excel berhasil dibuat.";
    }
    function attach(host, builder) {
        if (!host || host.querySelector("[data-excel-export]")) return;
        const wrap = document.createElement("div"); wrap.className = "excel-export-actions";
        const button = document.createElement("button"); button.type = "button"; button.className = "btn-primary"; button.dataset.excelExport = ""; button.textContent = "Ekspor Excel";
        const status = document.createElement("span"); status.className = "excel-export-status"; status.setAttribute("role", "status");
        button.addEventListener("click", async () => {
            status.textContent = ""; button.disabled = true;
            try { const result = builder(); await workbook(result.sheets, result.filename, status, result.meta || {}); }
            catch (error) { status.textContent = error?.message || "Ekspor Excel gagal. Coba lagi."; }
            finally { button.disabled = false; }
        });
        wrap.append(button, status); host.appendChild(wrap);
    }
    function labelModel(type, modelValue) {
        if (modelValue === "custom") return "Alat sendiri";
        const catalog = window.equipmentData?.find(item => item.id === type)?.models || [];
        const model = catalog[Number(modelValue)]; return model ? [model.manufacturer, model.model].filter(Boolean).join(" ") : modelValue || "—";
    }
    function formulaForProductivity(type, refs) {
        const f = fieldId[type]; if (!f) return null;
        const r = key => refs[labels[f[key]]?.[0]];
        const has = key => Boolean(f[key] && r(key));
        if (type === "dumptruck" && ["volume", "time", "efficiency"].every(has)) return `B${r("volume")}*60*B${r("efficiency")}/B${r("time")}`;
        if (["excavator", "wheelloader", "bulldozer"].includes(type) && ["volume", "factor", "time", "efficiency"].every(has)) return `B${r("volume")}*B${r("factor")}*3600*B${r("efficiency")}/B${r("time")}`;
        if (["motorgrader", "compactor"].includes(type) && ["width", "speed", "efficiency", "passes", "thickness"].every(has)) return `(B${r("width")}*B${r("speed")}*1000*B${r("efficiency")}/B${r("passes")})*B${r("thickness")}`;
        return null;
    }
    function productSheet(type, saved, result, title = names[type]) {
        const rows = [pair("Jenis alat", names[type] || type), pair("Model", result.model || labelModel(type, saved?.model)), pair("Basis volume", result.volumeBasis?.toUpperCase())];
        Object.entries(saved?.fields || {}).forEach(([key, value]) => { const field = labels[key]; if (field) rows.push(pair(field[0], value, field[1], "Parameter kalkulator tersimpan", "input")); });
        if (!Object.keys(saved?.fields || {}).length) rows.push(pair("Parameter input", "Input kalkulator tersimpan tidak tersedia; nilai hasil tersimpan digunakan sebagai acuan."));
        const qFormula = formulaForProductivity(type, Object.fromEntries(rows.map((row, index) => [row[0], index + 5])));
        rows.push(pair("Rumus produktivitas", formulas[type], "", "Rumus yang digunakan kalkulator EXCABASE."));
        rows.push(pair("Produktivitas per jam", result.hourly, "m³/jam", qFormula ? "Formula aktif memakai input kalkulator di sheet ini." : "Nilai produktivitas dari hasil kalkulator tersimpan.", qFormula ? "formula" : "input", qFormula ? refs => formulaForProductivity(type, refs) : null));
        const hourField = fieldId[type]?.hours; const hoursLabel = hourField ? labels[hourField][0] : null;
        if (hoursLabel && result.daily != null) rows.push(pair("Produktivitas per hari", result.daily, "m³/hari", "Produktivitas per jam × jam kerja per hari", "formula", refs => `B${refs["Produktivitas per jam"]}*B${refs[hoursLabel]}`));
        rows.push(pair("Waktu perhitungan", result.calculatedAt), pair("Asumsi", "Estimasi berdasarkan parameter dan asumsi; bukan jaminan hasil aktual."));
        if (type === "excavator") rows.push(pair("Asumsi khusus", "Koreksi Fv belum diterapkan secara eksplisit; asumsi Fv = 1."));
        if (type === "bulldozer") rows.push(pair("Asumsi khusus", "Koreksi kemiringan Fm belum diterapkan secara eksplisit; asumsi Fm = 1 (datar, 0%)."));
        return sheet(title, rows);
    }
    function combinedProductivitySheet(parts, title) {
        const rows = [];
        parts.forEach(part => {
            part.rows.forEach((row, index) => { row.scope = part.type; if (index === 0) row.kind = "section"; rows.push(row); });
        });
        return sheet(title, rows);
    }
    function productivityData() {
        if (fromProject()) {
            const project = activeProject(); if (!project?.id) throw new Error("Tidak ada Proyek Aktif yang dapat diekspor.");
            const results = project.results?.productivity || {}; const saved = read("excabase_productivity_" + project.id, {});
            const visible = [...document.querySelectorAll("[data-calculator]")].map(node => node.dataset.calculator);
            const types = visible.length ? visible : Object.keys(results);
            const parts = [...new Set(types)].filter(type => names[type] && results[type]).map(type => ({ type, ...productSheet(type, saved[type], results[type]) }));
            if (!parts.length) throw new Error("Belum ada hasil produktivitas untuk alat yang tampil pada Proyek Aktif.");
            const sheets = [sheet("Identitas Proyek", projectRows(project)), combinedProductivitySheet(parts, "Produktivitas Alat")];
            return { sheets, filename: "Produktivitas_Proyek_" + esc(project.name), meta: { project, calculationType: "Produktivitas Proyek Aktif" } };
        }
        const path = location.pathname; const combination = path.endsWith("produktivitas-kombinasi.html");
        const results = read(combination ? "excabase_combination_productivity_results" : "excabase_standalone_productivity_results", {});
        const saved = read(combination ? "excabase_combination_productivity_inputs" : "excabase_standalone_productivity_inputs", {});
        const selected = combination ? read("excabase_combination_productivity_selection", []) : [path.match(/produktivitas-([a-z]+)\.html$/)?.[1]];
        const parts = (selected || []).filter(type => names[type] && results[type]).map(type => ({ type, ...productSheet(type, saved[type], results[type]) }));
        if (!parts.length) throw new Error("Belum ada hasil produktivitas tersimpan untuk alat yang dipilih.");
        return { sheets: [sheet("Ringkasan", [pair("Mode", combination ? "Produktivitas Kombinasi Mandiri" : "Produktivitas Mandiri"), pair("Jumlah alat", parts.length, "jenis", "Hanya kalkulator yang dipilih dan memiliki hasil tersimpan.")]), combinedProductivitySheet(parts, "Produktivitas Alat")], filename: combination ? "Produktivitas_Kombinasi" : "Produktivitas_Mandiri", meta: { calculationType: combination ? "Produktivitas Kombinasi Mandiri" : "Produktivitas Mandiri" } };
    }
    function earthworkData() {
        let project = null; let result; let inputs;
        if (fromProject()) { project = activeProject(); if (!project?.id) throw new Error("Tidak ada Proyek Aktif yang dapat diekspor."); result = project.results?.earthwork; inputs = read("excabase_project_earthwork_factors_" + project.id)?.inputs || {}; }
        else { const saved = read("excabase_standalone_earthwork", {}); result = saved.result; inputs = saved.inputs || {}; }
        if (!result) throw new Error("Belum ada hasil volume tersimpan untuk mode ini. Hitung volume terlebih dahulu.");
        const rows = [];
        if (project) rows.push(...projectRows(project));
        rows.push(pair("Material", result.material || inputs.earthworkMaterial), pair("Sumber parameter", result.parameterSource || inputs.earthworkParameterSource), pair("Catatan sumber", result.sourceNote || inputs.earthworkSourceNote), pair("Volume BCM", result.bcm ?? inputs.earthworkBCM, "m³", "Volume tanah kondisi asli", "input"), pair("Swell factor", result.swellFactor ?? inputs.earthworkSwell, "%", "Parameter persen", "input"), pair("Volume LCM", result.lcm, "m³", "BCM × (1 + Swell Factor / 100)", "formula", refs => `B${refs["Volume BCM"]}*(1+B${refs["Swell factor"]}/100)`), pair("Shrinkage factor", result.shrinkageFactor ?? inputs.earthworkShrinkage, "%", "Parameter persen", "input"), pair("Volume CCM", result.ccm, "m³", "BCM × (1 − Shrinkage Factor / 100)", "formula", refs => `B${refs["Volume BCM"]}*(1-B${refs["Shrinkage factor"]}/100)`), pair("Waktu perhitungan", result.calculatedAt));
        return { sheets: [sheet("Volume Pekerjaan", rows)], filename: "Volume_Pekerjaan" + (project ? "_" + esc(project.name) : "_Mandiri"), meta: { project, calculationType: "Perhitungan Volume Pekerjaan" } };
    }
    function estimateTool(item, options) {
        const { title, model, project, productivityResult, productivityInput, hours, source, standalone } = options;
        const rows = [pair("Jenis alat", names[item.type] || item.type), pair("Merek / model", model || productivityResult?.model || item.model || "Model belum tercatat"), pair("Jumlah unit digunakan", item.units ?? item.equipmentCount, "unit", "Nilai tersimpan pada hasil estimasi", "input"), pair("Volume pekerjaan", item.workVolume ?? item.volume, item.workVolumeBasis?.toUpperCase() || item.basis?.toUpperCase(), "Nilai tersimpan pada hasil estimasi", "input"), pair("Biaya operasional per unit", item.costPerHour ?? source?.rate, "Rp/jam", "Nilai tersimpan pada hasil estimasi", "input"), pair("Jam kerja per hari", hours ?? source?.hours ?? 8, "jam/hari", "Parameter proyek atau kalkulator estimasi", "input"), pair("Basis volume", item.workVolumeBasis || item.basis, "")];
        const savedFields = productivityInput?.fields || {};
        Object.entries(savedFields).forEach(([key, value]) => { const field = labels[key]; if (field) rows.push(pair(field[0], value, field[1], "Parameter produktivitas tersimpan", "input")); });
        const refsBeforeQ = () => Object.fromEntries(rows.map((row, index) => [row[0], index + 5]));
        const qFormula = formulaForProductivity(item.type, refsBeforeQ());
        const qCached = item.hourlyProductivity ?? item.productivity ?? productivityResult?.hourly;
        rows.push(pair("Produktivitas per unit", qCached, "m³/jam", qFormula ? "Formula aktif memakai parameter produktivitas di atas." : "Snapshot produktivitas yang tersimpan pada estimasi.", qFormula ? "formula" : "input", qFormula ? refs => formulaForProductivity(item.type, refs) : null));
        rows.push(pair("Produktivitas total per jam", item.totalHourlyProductivity, "m³/jam", "Produktivitas per unit × jumlah unit", "formula", refs => `B${refs["Produktivitas per unit"]}*B${refs["Jumlah unit digunakan"]}`));
        rows.push(pair("Durasi dalam jam", item.durationHours ?? item.totalHours, "jam", "Volume pekerjaan / produktivitas total per jam", "formula", refs => `B${refs["Volume pekerjaan"]}/B${refs["Produktivitas total per jam"]}`));
        rows.push(pair("Durasi dalam hari kerja", item.durationDays ?? item.totalDays, "hari", "Durasi jam / jam kerja per hari", "formula", refs => `B${refs["Durasi dalam jam"]}/B${refs["Jam kerja per hari"]}`));
        rows.push(pair("Biaya per jam total", item.totalHourlyCost ?? (Number(item.costPerHour ?? source?.rate) * Number(item.units ?? item.equipmentCount)), "Rp/jam", "Biaya per unit × jumlah unit", "formula", refs => `B${refs["Biaya operasional per unit"]}*B${refs["Jumlah unit digunakan"]}`));
        rows.push(pair("Biaya operasional", item.totalOperatingCost ?? item.totalCost, "Rp", "Durasi jam × biaya per jam total", "result", refs => `B${refs["Durasi dalam jam"]}*B${refs["Biaya per jam total"]}`));
        rows.push(pair("Rumus produktivitas alat", formulas[item.type] || "Produktivitas per unit dari hasil tersimpan."), pair("Waktu perhitungan", item.calculatedAt || options.calculatedAt));
        const refs = Object.fromEntries(rows.map((row, index) => [row[0], index + 5]));
        return { spec: sheet(title, rows), refs };
    }
    function estimateTable(project, tools, calculationType) {
        const cols = ["Jenis Alat", "Merek / Model", "Jumlah (unit)", "Produktivitas Total (m³/jam)", "Durasi (hari)", "Biaya Operasional (Rp)"];
        const rows = tools.map(tool => [tool.typeName, tool.model, formulaCell(`'${tool.sheetName.replace(/'/g, "''")}'!B${tool.refs["Jumlah unit digunakan"]}`, tool.item.units ?? tool.item.equipmentCount), formulaCell(`'${tool.sheetName.replace(/'/g, "''")}'!B${tool.refs["Produktivitas total per jam"]}`, tool.item.totalHourlyProductivity), formulaCell(`'${tool.sheetName.replace(/'/g, "''")}'!B${tool.refs["Durasi dalam hari kerja"]}`, tool.item.durationDays ?? tool.item.totalDays), formulaCell(`'${tool.sheetName.replace(/'/g, "''")}'!B${tool.refs["Biaya operasional"]}`, tool.item.totalOperatingCost ?? tool.item.totalCost)]);
        const last = rows.length + 4;
        if (rows.length) rows.push(["TOTAL ESTIMASI", "", formulaCell(`SUM(C5:C${last})`, tools.reduce((sum, tool) => sum + Number((tool.item.units ?? tool.item.equipmentCount) || 0), 0), "result"), "—", formulaCell(`MAX(E5:E${last})`, Math.max(...tools.map(tool => Number(tool.item.durationDays ?? tool.item.totalDays) || 0)), "result"), formulaCell(`SUM(F5:F${last})`, tools.reduce((sum, tool) => sum + Number((tool.item.totalOperatingCost ?? tool.item.totalCost) || 0), 0), "result")]);
        else rows.push(["Belum ada rincian alat dalam estimasi terbaru yang dapat diekspor.", "", "", "", "", ""]);
        return sheet(calculationType, rows, cols, { 2: "#,##0", 3: "#,##0.00", 4: "#,##0.00", 5: '"Rp" #,##0;[Red]-"Rp" #,##0' });
    }
    function estimateData() {
        const projectMode = fromProject(); const project = projectMode ? activeProject() : null;
        if (projectMode && !project?.id) throw new Error("Tidak ada Proyek Aktif yang dapat diekspor.");
        const stored = projectMode ? project.results?.estimate : read("excabase_standalone_estimate", {});
        const estimate = projectMode ? stored : stored?.calculated;
        if (!estimate) throw new Error("Belum ada hasil estimasi tersimpan untuk mode ini.");
        if (!projectMode && JSON.stringify(estimate.inputs) !== JSON.stringify(stored?.inputs)) throw new Error("Input estimasi berubah. Hitung ulang sebelum mengekspor hasil terbaru.");
        const items = Array.isArray(estimate.equipment) ? estimate.equipment : [];
        if (!items.length) throw new Error("Rincian alat pada hasil estimasi belum tersedia.");
        const savedProducts = projectMode ? read("excabase_productivity_" + project.id, {}) : {};
        const usedToolNames = new Set();
        const tools = items.map((item, index) => {
            const pResult = project?.results?.productivity?.[item.type]; const pInput = savedProducts[item.type];
            const source = estimate.inputs?.equipment?.[item.type]; const model = pResult?.model || item.model || source?.model || "Model belum tercatat";
            const title = "Alat " + (index + 1) + " - " + (names[item.type] || item.type);
            const built = estimateTool(item, { title, model, project, productivityResult: pResult, productivityInput: pInput, hours: projectMode ? project.workHoursPerDay : estimate.inputs?.hours, source, standalone: !projectMode, calculatedAt: estimate.calculatedAt });
            const sheetName = uniqueSheetName(title, usedToolNames);
            built.spec.title = sheetName; built.sheetName = sheetName;
            built.typeName = names[item.type] || item.type; built.model = model; built.item = item;
            return built;
        });
        const summaryTitle = projectMode ? "Rekap Estimasi" : "Rekap Estimasi Mandiri";
        const details = estimateTable(project, tools, summaryTitle);
        const identity = projectMode ? sheet("Identitas Proyek", projectRows(project)) : sheet("Parameter Pekerjaan", [pair("Mode estimasi", estimate.inputs?.mode === "units" ? "Berdasarkan jumlah unit" : "Berdasarkan target durasi", ""), pair("Jam kerja per hari", estimate.inputs?.hours, "jam/hari"), pair("Waktu perhitungan", estimate.calculatedAt)]);
        return { sheets: [details, identity, ...tools.map(tool => tool.spec)], filename: "Estimasi_" + (project ? "Proyek_" + esc(project.name) : "Mandiri"), meta: { project, calculationType: projectMode ? "Estimasi Proyek Aktif" : "Estimasi Mandiri" } };
    }
    function fleetSheets(project) {
        const fleet = project?.results?.fleet; if (!fleet) return [];
        if (!fleet.scenarios) {
            const rows = [pair("Jenis simulasi", "Ringkasan armada tersimpan lama"), pair("Volume proyek", fleet.projectVolume, "m³"), pair("Target durasi", fleet.targetDays, "hari"), pair("Jam kerja", fleet.workingHours, "jam/hari"), pair("Waktu perhitungan", fleet.calculatedAt)];
            ["bulldozer", "grader", "compactor"].forEach(type => { const item = fleet[type]; if (item) rows.push(pair(names[type] || type, `${item.count} unit; ${item.productivityPerHour} m³/jam/unit; ${item.dailyProductivity} m³/hari`, "", "Ringkasan armada tersimpan apa adanya.")); });
            return [sheet("Armada Tersimpan", rows)];
        }
        const selected = String(fleet.selectedScenario || "");
        const scenarios = Object.entries(fleet.scenarios).sort(([a], [b]) => Number(b === selected) - Number(a === selected));
        const columns = ["Skenario", "Keterangan", "Jenis alat", "Unit", "Produktivitas total (m³/jam)", "Volume kerja (m³)", "Durasi (jam)", "Durasi (hari)", "Biaya/jam (Rp)", "Biaya total (Rp)", "Ringkasan skenario"];
        const rows = [pair("Skenario terpilih", selected || "Belum ditentukan"), pair("Target durasi proyek", fleet.targetDays, "hari"), pair("Jam kerja per hari", fleet.workHoursPerDay, "jam/hari")];
        scenarios.forEach(([key, scenario]) => {
            const selectedScenario = key === selected;
            const heading = [key, selectedScenario ? "TERPILIH" : "Alternatif", "", "", "", "", "", "", "", "", `Unit: ${scenario?.totalUnits ?? "—"}; biaya: ${scenario?.totalCost ?? "—"}; durasi terlama: ${scenario?.longestEquipmentDuration ?? "—"} hari`];
            heading.kind = "section"; rows.push(heading);
            (scenario?.equipment || []).forEach(item => rows.push([key, selectedScenario ? "TERPILIH" : "Alternatif", names[item.type] || item.type, item.units, item.totalProductivity, item.workVolume, item.durationHours, item.durationDays, item.hourlyCost, item.totalCost, ""]));
        });
        const output = [sheet("Perbandingan Armada", rows, columns, { 3: "#,##0", 4: "#,##0.00", 5: "#,##0.00", 6: "#,##0.00", 7: "#,##0.00", 8: '"Rp" #,##0', 9: '"Rp" #,##0' })];
        return output;
    }
    function projectReport() {
        const project = activeProject(); if (!project?.id) throw new Error("Tidak ada Proyek Aktif yang dapat diekspor.");
        const result = project.results || {}; const completed = String(project.status || "").toLowerCase() === "selesai";
        const estimateCurrent = completed || (typeof isExcabaseEstimateCurrent !== "function" ? false : isExcabaseEstimateCurrent(project));
        const fleetCurrent = completed || (typeof isExcabaseFleetCurrent !== "function" ? false : isExcabaseFleetCurrent(project));
        // Match the report: its estimate equipment list is the sole source of rows and tool tabs.
        const equipment = estimateCurrent && Array.isArray(result.estimate?.equipment) ? result.estimate.equipment : [];
        const savedInputs = read("excabase_productivity_" + project.id, {}); const usedToolNames = new Set();
        const tools = equipment.map((item, index) => {
            const pResult = result.productivity?.[item.type]; const pInput = savedInputs[item.type];
            const model = typeof pResult?.model === "string" && pResult.model.trim() ? pResult.model.trim() : "Model belum tercatat";
            const title = "Alat " + (index + 1) + " - " + (names[item.type] || item.type);
            const built = estimateTool(item, { title, model, project, productivityResult: pResult, productivityInput: pInput, hours: project.workHoursPerDay, calculatedAt: result.estimate?.calculatedAt });
            built.sheetName = uniqueSheetName(title, usedToolNames); built.spec.title = built.sheetName; built.typeName = names[item.type] || item.type; built.model = model; built.item = item;
            return built;
        });
        const summary = estimateTable(project, tools, "Rekapitulasi Estimasi Alat Berat");
        const sheets = [sheet("Identitas Proyek", [...projectRows(project), pair("Kemutakhiran estimasi", estimateCurrent ? "Terkini" : "Hasil lama tidak ditampilkan pada halaman laporan"), pair("Jumlah baris estimasi", equipment.length, "baris", "Daftar dan urutan alat mengikuti project.results.estimate.equipment.")]), summary];
        if (result.earthwork) {
            const earth = result.earthwork;
            sheets.push(sheet("Volume Pekerjaan", [pair("Material", earth.material), pair("Sumber parameter", earth.parameterSource), pair("Catatan sumber", earth.sourceNote), pair("Volume BCM", earth.bcm, "m³", "Volume tanah kondisi asli", "input"), pair("Swell factor", earth.swellFactor, "%", "Parameter persen", "input"), pair("Volume LCM", earth.lcm, "m³", "BCM × (1 + Swell Factor / 100)", "formula", refs => `B${refs["Volume BCM"]}*(1+B${refs["Swell factor"]}/100)`), pair("Shrinkage factor", earth.shrinkageFactor, "%", "Parameter persen", "input"), pair("Volume CCM", earth.ccm, "m³", "BCM × (1 − Shrinkage Factor / 100)", "formula", refs => `B${refs["Volume BCM"]}*(1-B${refs["Shrinkage factor"]}/100)`), pair("Waktu perhitungan", earth.calculatedAt)]));
        }
        if (equipment.length) tools.forEach(tool => sheets.push(tool.spec));
        if (fleetCurrent) sheets.push(...fleetSheets(project));
        return { sheets, filename: "Laporan_Proyek_" + esc(project.name), meta: { project, calculationType: "Analisis & Laporan Proyek Aktif" } };
    }
    function init() {
        const path = location.pathname;
        if (!document.getElementById("excelExportStyles")) { const style = document.createElement("style"); style.id = "excelExportStyles"; style.textContent = ".excel-export-actions{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:16px 0}.excel-export-actions button{cursor:pointer;padding:10px 16px;border:0;border-radius:8px;background:#17324d;color:#fff;font:inherit;font-weight:600}.excel-export-actions button:hover{background:#10263b}.excel-export-status{font-size:.92rem;color:#334155}"; document.head.appendChild(style); }
        if (path.endsWith("kalkulator-volume-tanah.html")) attach(document.querySelector(".earthwork-result-panel") || document.querySelector(".calculator-result") || document.querySelector(".main-content"), earthworkData);
        if (/produktivitas-(excavator|dumptruck|wheelloader|motorgrader|bulldozer|compactor|kombinasi)\.html$/.test(path)) attach(document.querySelector("[data-standalone-calculator]") || document.querySelector("#combinationCalculators") || document.querySelector("main"), productivityData);
        if (path.endsWith("produktivitas.html") && fromProject()) attach(document.querySelector("#projectProductivityCalculators") || document.querySelector(".main-content") || document.querySelector("main"), productivityData);
        if (path.endsWith("estimasi-proyek.html")) attach(document.querySelector(".calculator-result") || document.querySelector(".main-content"), estimateData);
        if (path.endsWith("simulasi-armada.html")) attach(document.querySelector("#fleetComparisonBody")?.closest(".calculator-card"), () => { const project = activeProject(); if (!project?.id) throw new Error("Tidak ada Proyek Aktif yang dapat diekspor."); if (!project.results?.fleet) throw new Error("Belum ada hasil simulasi armada tersimpan."); return { sheets: [sheet("Identitas Proyek", projectRows(project)), ...fleetSheets(project)], filename: "Simulasi_Armada_" + esc(project.name), meta: { project, calculationType: "Simulasi Armada" } }; });
        if (path.endsWith("analisis-laporan.html")) attach(document.querySelector(".report-header .report-actions"), projectReport);
        if (path.endsWith("rekomendasi.html") && fromProject()) attach(document.querySelector("#recommendationResult")?.parentElement, () => { const project = activeProject(); if (!project?.id || !project.results?.recommendation) throw new Error("Belum ada hasil rekomendasi pada Proyek Aktif."); return { sheets: [sheet("Rekomendasi", [...projectRows(project), ...Object.entries(project.results.recommendation).map(([key, value]) => pair(key, typeof value === "object" ? JSON.stringify(value) : value))])], filename: "Rekomendasi_" + esc(project.name), meta: { project, calculationType: "Rekomendasi Alat" } }; });
        if (path.endsWith("perbandingan-alat.html")) attach(document.querySelector("#comparisonResult")?.parentElement, () => { const root = document.getElementById("comparisonResult"); const cards = [...(root?.querySelectorAll(".comparison-item") || [])]; if (cards.length !== 2) throw new Error("Pilih dua alat dan tampilkan hasil perbandingan terlebih dahulu."); const rows = cards.flatMap(card => [pair("Alat", card.querySelector("h4")?.innerText), ...[...card.querySelectorAll("p")].map(p => pair(p.innerText.split(":")[0], p.innerText.slice(p.innerText.indexOf(":") + 1).trim()))]); rows.push(pair("Kesimpulan", root.querySelector(".comparison-conclusion")?.innerText), pair("Catatan", root.querySelector("small")?.innerText)); return { sheets: [sheet("Perbandingan Alat", rows)], filename: "Perbandingan_Alat_EXCABASE", meta: { calculationType: "Perbandingan Alat Referensi" } }; });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true }); else init();
})();

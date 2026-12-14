/* Standalone technical report generator for the active EXCABASE project. */
(function () {
    "use strict";

    const equipmentNames = {
        excavator: "Excavator", dumptruck: "Dump Truck", wheelloader: "Wheel Loader",
        motorgrader: "Motor Grader", bulldozer: "Bulldozer", compactor: "Compactor"
    };
    const scenarios = { dasar: "Dasar", hemat: "Hemat", cepat: "Cepat" };
    const parameterLabels = {
        bucket: ["Kapasitas bucket", "m³"], fillFactor: ["Bucket fill factor", ""], cycleTime: ["Waktu siklus", "detik"], efficiency: ["Efisiensi kerja", ""], workingHours: ["Jam kerja per hari", "jam"],
        truckCapacity: ["Kapasitas bak", "m³"], truckCycleTime: ["Waktu siklus total", "menit"], truckEfficiency: ["Efisiensi kerja", ""], truckWorkingHours: ["Jam kerja per hari", "jam"],
        loaderBucket: ["Kapasitas bucket", "m³"], loaderFillFactor: ["Bucket fill factor", ""], loaderCycleTime: ["Waktu siklus", "detik"], loaderEfficiency: ["Efisiensi kerja", ""], loaderWorkingHours: ["Jam kerja per hari", "jam"],
        graderWidth: ["Lebar efektif blade", "m"], graderSpeed: ["Kecepatan grading", "km/jam"], graderEfficiency: ["Efisiensi kerja", ""], graderPasses: ["Jumlah lintasan", "lintasan"], graderThickness: ["Tebal lapisan material lepas", "m"], graderWorkingHours: ["Jam kerja per hari", "jam"],
        dozerCapacity: ["Kapasitas blade", "m³"], dozerFillFactor: ["Blade fill factor", ""], dozerCycleTime: ["Waktu siklus", "detik"], dozerEfficiency: ["Efisiensi kerja", ""], dozerWorkingHours: ["Jam kerja per hari", "jam"],
        compactorWidth: ["Lebar efektif pemadatan", "m"], compactorSpeed: ["Kecepatan pemadatan", "km/jam"], compactorEfficiency: ["Efisiensi kerja", ""], compactorPasses: ["Jumlah lintasan", "lintasan"], compactorThickness: ["Tebal akhir lapisan", "m"], compactorWorkingHours: ["Jam kerja per hari", "jam"]
    };
    const formulas = {
        excavator: "Q = (V × FF × 3600 × E) / CT; Qharian = Q × H",
        dumptruck: "Q = (Kapasitas × 60 × E) / Waktu siklus; Qharian = Q × H",
        wheelloader: "Q = (V × FF × 3600 × E) / CT; Qharian = Q × H",
        bulldozer: "Q = (Vb × FF × 3600 × E) / CT; Qharian = Q × H",
        motorgrader: "Q = (L × V × 1000 × E / N) × Tebal lapisan; Qharian = Q × H",
        compactor: "Q = (L × V × 1000 × E / N) × Tebal lapisan; Qharian = Q × H"
    };
    const colors = { navy: [23, 50, 77], yellow: [234, 179, 8], gray: [90, 98, 108], pale: [239, 242, 245], line: [196, 202, 208], black: [24, 28, 32] };
    const PAGE = { width: 210, height: 297, left: 30, right: 25, top: 25, bottom: 272 };
    let busy = false;

    const finite = value => value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value));
    const numeric = value => finite(value) ? Number(value) : null;
    const formatNumber = (value, digits = 2) => finite(value) ? Number(value).toLocaleString("id-ID", { maximumFractionDigits: digits }) : "—";
    const formatMoney = value => finite(value) ? "Rp " + Number(value).toLocaleString("id-ID", { maximumFractionDigits: 0 }) : "—";
    const formatDate = value => {
        const date = value ? new Date(value) : new Date();
        return Number.isNaN(date.getTime()) ? String(value || "Tidak tersedia") : new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "long", year: "numeric" }).format(date);
    };
    const safeText = value => value === null || value === undefined || value === "" ? "Tidak tersedia" : String(value);
    const getProject = () => typeof getExcabaseActiveProject === "function"
        ? getExcabaseActiveProject()
        : JSON.parse(localStorage.getItem("excabase_active_project") || "null");
    const readLocal = key => { try { return JSON.parse(localStorage.getItem(key) || "null"); } catch { return null; } };
    const equipmentName = type => equipmentNames[type] || type || "Alat";
    const fmtBasis = basis => String(basis || "").toUpperCase() || "Basis belum tercatat";
    const inputFields = (project, type) => {
        const embedded = project.results?.productivityInputs?.[type];
        const legacy = readLocal("excabase_productivity_" + project.id)?.[type];
        return embedded?.fields || legacy?.fields || {};
    };

    function loadFont(doc) {
        const fonts = window.ExcabaseReportFonts;
        if (!fonts?.regular || !fonts?.bold) throw new Error("Font laporan belum termuat. Muat ulang halaman lalu coba kembali.");
        doc.addFileToVFS("Tinos-Regular.ttf", atob(fonts.regular));
        doc.addFont("Tinos-Regular.ttf", "Tinos", "normal");
        doc.addFileToVFS("Tinos-Bold.ttf", atob(fonts.bold));
        doc.addFont("Tinos-Bold.ttf", "Tinos", "bold");
    }

    function currentResults(project) {
        const results = project.results || {};
        const completed = String(project.status || "").toLowerCase() === "selesai";
        const estimateCurrent = completed || (typeof isExcabaseEstimateCurrent === "function" && isExcabaseEstimateCurrent(project));
        const fleetCurrent = completed || (typeof isExcabaseFleetCurrent === "function" && isExcabaseFleetCurrent(project));
        const equipment = estimateCurrent && Array.isArray(results.estimate?.equipment)
            ? results.estimate.equipment.filter(item => item && typeof item === "object") : [];
        const selected = Array.isArray(results.selectedEquipment) ? results.selectedEquipment : [];
        const selectedTypes = Object.keys(equipmentNames).filter(type => selected.some(value => {
            const normalized = String(value).toLowerCase().replace(/[^a-z]/g, "");
            return normalized === type || normalized === equipmentName(type).toLowerCase().replace(/[^a-z]/g, "");
        }));
        const productivityTypes = equipment.length ? [...new Set(equipment.map(item => item.type).filter(Boolean))] : selectedTypes;
        const productivity = productivityTypes.map(type => ({ type, result: results.productivity?.[type], fields: inputFields(project, type) })).filter(item => item.result);
        const totalUnits = equipment.length ? equipment.reduce((sum, item) => sum + (numeric(item.units) || 0), 0) : null;
        const totalCost = equipment.length ? equipment.reduce((sum, item) => sum + (numeric(item.totalOperatingCost) || 0), 0) : null;
        const longestDuration = equipment.length ? Math.max(...equipment.map(item => numeric(item.durationDays) ?? 0)) : null;
        return { results, completed, estimateCurrent, fleetCurrent, equipment, productivity, totalUnits, totalCost, longestDuration };
    }

    function addHeaderFooter(doc, project, issuedAt) {
        const total = doc.getNumberOfPages();
        for (let page = 1; page <= total; page++) {
            doc.setPage(page);
            const width = doc.internal.pageSize.getWidth(); const height = doc.internal.pageSize.getHeight();
            doc.setFont("Tinos", "bold"); doc.setFontSize(11); doc.setTextColor(...colors.navy);
            doc.text("EXCABASE", PAGE.left, 12);
            doc.setFont("Tinos", "normal"); doc.setFontSize(7); doc.setTextColor(...colors.gray);
            doc.text("HEAVY EQUIPMENT MANAGEMENT", PAGE.left + 23, 12);
            doc.text("Laporan Hasil Perencanaan Alat Berat", width - PAGE.right, 12, { align: "right" });
            doc.setDrawColor(...colors.navy); doc.setLineWidth(0.35); doc.line(PAGE.left, 18, width - PAGE.right, 18);
            doc.setDrawColor(...colors.yellow); doc.setLineWidth(0.6); doc.line(PAGE.left, 18.8, PAGE.left + 22, 18.8);
            doc.setDrawColor(...colors.line); doc.setLineWidth(0.25); doc.line(PAGE.left, height - 18, width - PAGE.right, height - 18);
            doc.setFont("Tinos", "normal"); doc.setFontSize(8); doc.setTextColor(...colors.gray);
            doc.text("ID Proyek: " + safeText(project.id) + "  |  Diterbitkan " + issuedAt, PAGE.left, height - 12);
            doc.text("Halaman " + page + " dari " + total, width - PAGE.right, height - 12, { align: "right" });
        }
    }

    function sectionTitle(doc, title, state) {
        // Keep a heading with enough room for the beginning of its content.
        if (state.y + 35 > PAGE.bottom) { doc.addPage("a4", "portrait"); state.y = PAGE.top; }
        doc.setFont("Tinos", "bold"); doc.setFontSize(14); doc.setTextColor(...colors.navy);
        doc.text(title, PAGE.left, state.y);
        doc.setDrawColor(...colors.yellow); doc.setLineWidth(0.7); doc.line(PAGE.left, state.y + 2.2, PAGE.left + Math.min(35, doc.getTextWidth(title)), state.y + 2.2);
        state.y += 10;
    }

    function paragraph(doc, text, state, options = {}) {
        const indent = options.indent || 0; const width = PAGE.width - PAGE.left - PAGE.right - indent;
        const size = options.size || 11;
        // jsPDF's lineHeightFactor is a multiplier, not a length in mm. Keep
        // vertical layout in the same units as the document (millimetres).
        const lineHeightFactor = options.lineHeightFactor || 1.35;
        const lineStep = size * lineHeightFactor * 25.4 / 72;
        doc.setFont("Tinos", options.bold ? "bold" : "normal"); doc.setFontSize(size); doc.setTextColor(...(options.color || colors.black));
        const lines = doc.splitTextToSize(String(text), width);
        let offset = 0;
        while (offset < lines.length) {
            const available = PAGE.bottom - state.y - 3;
            const capacity = Math.floor(available / lineStep);
            if (capacity < 1) { doc.addPage("a4", "portrait"); state.y = PAGE.top; continue; }
            const count = Math.min(capacity, lines.length - offset);
            const pageLines = lines.slice(offset, offset + count);
            doc.text(pageLines, PAGE.left + indent, state.y, { lineHeightFactor });
            state.y += count * lineStep;
            offset += count;
            if (offset < lines.length) { doc.addPage("a4", "portrait"); state.y = PAGE.top; }
        }
        state.y += options.gap ?? 3;
    }

    function keyValueTable(doc, rows, state, options = {}) {
        if (!rows.length) return;
        if (state.y + 24 > PAGE.bottom) { doc.addPage("a4", "portrait"); state.y = PAGE.top; }
        doc.autoTable({
            startY: state.y, margin: { left: PAGE.left, right: PAGE.right, top: PAGE.top, bottom: 25 },
            head: options.head || [["Uraian", "Data"]], body: rows,
            theme: "grid", styles: { font: "Tinos", fontSize: 9.5, cellPadding: 2, overflow: "linebreak", textColor: colors.black, lineColor: colors.line, lineWidth: 0.2, valign: "top" },
            headStyles: { font: "Tinos", fontStyle: "bold", fillColor: [232, 235, 238], textColor: colors.navy, lineColor: colors.line },
            alternateRowStyles: { fillColor: [249, 250, 251] },
            columnStyles: options.columnStyles || {},
            rowPageBreak: "avoid", showHead: "everyPage", tableWidth: "auto"
        });
        state.y = doc.lastAutoTable.finalY + (options.gap ?? 5);
    }

    function wideTable(doc, title, head, body, state) {
        doc.addPage("a4", "landscape");
        const width = doc.internal.pageSize.getWidth();
        const titleY = PAGE.top;
        doc.setFont("Tinos", "bold"); doc.setFontSize(13); doc.setTextColor(...colors.navy); doc.text(title, PAGE.left, titleY);
        doc.autoTable({
            startY: titleY + 6, margin: { left: PAGE.left, right: PAGE.right, top: PAGE.top, bottom: 25 },
            head, body, theme: "grid", tableWidth: width - PAGE.left - PAGE.right,
            styles: { font: "Tinos", fontSize: 8.3, cellPadding: 1.8, overflow: "linebreak", textColor: colors.black, lineColor: colors.line, lineWidth: 0.2, valign: "top" },
            headStyles: { font: "Tinos", fontStyle: "bold", fillColor: [232, 235, 238], textColor: colors.navy, lineColor: colors.line },
            alternateRowStyles: { fillColor: [249, 250, 251] }, rowPageBreak: "avoid", showHead: "everyPage", horizontalPageBreak: true, horizontalPageBreakRepeat: [0, 1]
        });
        doc.addPage("a4", "portrait"); state.y = PAGE.top;
    }

    function identityRows(project, data, issuedAt) {
        const rows = [
            ["ID Proyek", safeText(project.id)], ["Nama proyek", safeText(project.name)], ["Lokasi", safeText(project.location)],
            ["Jenis pekerjaan", safeText(project.workType)], ["Jenis material", safeText(project.soilType)],
            ["Volume awal proyek", finite(project.soilVolumeBCM) ? formatNumber(project.soilVolumeBCM) + " BCM" : "Tidak tersedia"],
            ["Target durasi", finite(project.targetDays) ? formatNumber(project.targetDays) + " hari" : "Tidak tersedia"],
            ["Jam kerja per hari", finite(project.workHoursPerDay) ? formatNumber(project.workHoursPerDay) + " jam/hari" : "Tidak tersedia"],
            ["Status proyek", safeText(project.status)], ["Tanggal pembuatan", formatDate(project.createdAt)], ["Tanggal penerbitan", issuedAt]
        ];
        if (data.estimateCurrent && data.equipment.length) rows.push(["Status estimasi", "Terkini"]);
        else if (data.results.estimate?.equipment?.length) rows.push(["Status estimasi", "Hasil lama tidak disajikan sebagai estimasi terkini"]);
        if (data.fleetCurrent && data.results.fleet?.scenarios) rows.push(["Status simulasi", "Terkini"]);
        else if (data.results.fleet) rows.push(["Status simulasi", "Hasil lama tidak disajikan sebagai simulasi terkini"]);
        return rows;
    }

    function addCover(doc, project, issuedAt) {
        const w = doc.internal.pageSize.getWidth(); const h = doc.internal.pageSize.getHeight();
        doc.setFillColor(255, 255, 255); doc.rect(0, 0, w, h, "F");
        doc.setDrawColor(...colors.navy); doc.setLineWidth(1.2); doc.line(PAGE.left, 40, w - PAGE.right, 40);
        doc.setDrawColor(...colors.yellow); doc.setLineWidth(1.4); doc.line(PAGE.left, 42, PAGE.left + 43, 42);
        doc.setFont("Tinos", "bold"); doc.setFontSize(25); doc.setTextColor(...colors.navy); doc.text("EXCABASE", PAGE.left, 62);
        doc.setFont("Tinos", "normal"); doc.setFontSize(10); doc.setTextColor(...colors.gray); doc.text("HEAVY EQUIPMENT MANAGEMENT", PAGE.left, 70);
        doc.setFont("Tinos", "bold"); doc.setFontSize(22); doc.setTextColor(...colors.black);
        doc.text(doc.splitTextToSize("LAPORAN HASIL PERENCANAAN ALAT BERAT", w - PAGE.left - PAGE.right), PAGE.left, 112, { lineHeightFactor: 1.2 });
        doc.setDrawColor(...colors.yellow); doc.setLineWidth(1.1); doc.line(PAGE.left, 139, PAGE.left + 55, 139);
        doc.setFont("Tinos", "normal"); doc.setFontSize(13); doc.setTextColor(...colors.gray);
        doc.text(doc.splitTextToSize("Pekerjaan tanah dan pemindahan material", w - PAGE.left - PAGE.right), PAGE.left, 151);
        const coverRows = [["Nama proyek", safeText(project.name)], ["Lokasi", safeText(project.location)], ["ID Proyek", safeText(project.id)], ["Tanggal penerbitan", issuedAt]];
        doc.autoTable({ startY: 188, margin: { left: PAGE.left, right: PAGE.right }, body: coverRows, theme: "plain", styles: { font: "Tinos", fontSize: 12, cellPadding: 3.2, textColor: colors.black }, columnStyles: { 0: { fontStyle: "bold", cellWidth: 45 }, 1: { cellWidth: 110 } } });
        doc.setDrawColor(...colors.navy); doc.setLineWidth(0.4); doc.line(PAGE.left, h - 40, w - PAGE.right, h - 40);
        doc.setFont("Tinos", "normal"); doc.setFontSize(9); doc.setTextColor(...colors.gray);
        doc.text("Dokumen proyek EXCABASE", PAGE.left, h - 32);
    }

    function volumeRows(project, earth) {
        const rows = [];
        const bcm = earth?.bcm ?? earth?.BCM ?? project.soilVolumeBCM;
        const swell = earth?.swellFactor;
        const shrinkage = earth?.shrinkageFactor;
        if (finite(bcm)) rows.push(["Volume kondisi asli", formatNumber(bcm) + " m³", "BCM"]);
        if (finite(swell)) rows.push(["Swell factor", formatNumber(swell) + "%", "Parameter tersimpan"]);
        if (finite(earth?.lcm)) rows.push(["Volume kondisi lepas", formatNumber(earth.lcm) + " m³", "LCM"]);
        if (finite(shrinkage)) rows.push(["Shrinkage factor", formatNumber(shrinkage) + "%", "Parameter tersimpan"]);
        if (finite(earth?.ccm)) rows.push(["Volume kondisi padat", formatNumber(earth.ccm) + " m³", "CCM"]);
        if (earth?.material || project.soilType) rows.push(["Material", safeText(earth?.material || project.soilType), ""]);
        if (earth?.parameterSource) rows.push(["Sumber parameter", earth.parameterSource, ""]);
        if (earth?.sourceNote) rows.push(["Catatan sumber", earth.sourceNote, ""]);
        if (earth?.calculatedAt) rows.push(["Waktu perhitungan", formatDate(earth.calculatedAt), ""]);
        return rows;
    }

    function productivityFormulaRows(item) {
        const result = item.result; const fields = item.fields || {};
        const rows = [["Jenis alat", equipmentName(item.type), ""], ["Model", safeText(result.model), ""], ["Basis volume", fmtBasis(result.volumeBasis), ""]];
        Object.entries(fields).forEach(([key, value]) => {
            const label = parameterLabels[key];
            if (label) rows.push([label[0], safeText(value), label[1]]);
        });
        if (!Object.keys(fields).some(key => parameterLabels[key])) rows.push(["Parameter input", "Input parameter tidak tersedia pada data tersimpan.", ""]);
        rows.push(["Rumus EXCABASE", formulas[item.type] || "Rumus tidak tersedia pada data modul.", ""]);
        rows.push(["Tahapan", "Parameter tersimpan → rumus modul → hasil produktivitas tersimpan. Tidak ada nilai antara yang dihasilkan ulang saat ekspor.", ""]);
        if (finite(result.hourly)) rows.push(["Produktivitas per jam", formatNumber(result.hourly) + " m³/jam", fmtBasis(result.volumeBasis)]);
        if (finite(result.daily)) rows.push(["Produktivitas per hari", formatNumber(result.daily) + " m³/hari", fmtBasis(result.volumeBasis)]);
        if (result.calculatedAt) rows.push(["Waktu perhitungan", formatDate(result.calculatedAt), ""]);
        if (item.type === "excavator") rows.push(["Asumsi modul", "Koreksi Fv belum diterapkan secara eksplisit; asumsi Fv = 1.", ""]);
        if (item.type === "bulldozer") rows.push(["Asumsi modul", "Koreksi kemiringan Fm belum diterapkan secara eksplisit; asumsi Fm = 1 (datar, 0%).", ""]);
        return rows;
    }

    function estimateRows(project, data) {
        const body = data.equipment.map(item => {
            const savedModel = project.results?.productivity?.[item.type]?.model;
            const model = typeof savedModel === "string" && savedModel.trim() ? savedModel.trim() : "Model belum tercatat";
            return [equipmentName(item.type), model, formatNumber(item.units, 0), formatNumber(item.workVolume) + " m³ (" + fmtBasis(item.workVolumeBasis) + ")", formatNumber(item.totalHourlyProductivity) + " m³/jam", formatNumber(item.durationDays) + " hari", formatMoney(item.costPerHour) + "/jam/unit", formatMoney(item.totalOperatingCost)];
        });
        const units = data.equipment.reduce((sum, item) => sum + (numeric(item.units) || 0), 0);
        const cost = data.equipment.reduce((sum, item) => sum + (numeric(item.totalOperatingCost) || 0), 0);
        const longest = Math.max(...data.equipment.map(item => numeric(item.durationDays) || 0));
        if (body.length) body.push(["TOTAL ESTIMASI", "", formatNumber(units, 0), "—", "—", formatNumber(longest) + " hari (alat terlama)", "—", formatMoney(cost)]);
        return { body };
    }

    function scenarioData(fleet, projectTarget) {
        const keys = Object.keys(scenarios).filter(key => fleet.scenarios?.[key]);
        const summary = keys.map(key => {
            const result = fleet.scenarios[key];
            const meetsTarget = finite(projectTarget) && Number(projectTarget) > 0 && finite(result.longestEquipmentDuration)
                ? Number(result.longestEquipmentDuration) <= Number(projectTarget) ? "Memenuhi" : "Belum memenuhi"
                : "Data target atau durasi belum lengkap";
            return ["Skenario " + scenarios[key] + (key === fleet.selectedScenario ? " (TERPILIH)" : ""), formatNumber(result.totalUnits, 0) + " unit", formatNumber(result.longestEquipmentDuration) + " hari", formatMoney(result.totalCost), meetsTarget];
        });
        const equipment = keys.flatMap(key => (fleet.scenarios[key]?.equipment || []).map(item => [
            scenarios[key] + (key === fleet.selectedScenario ? " (TERPILIH)" : ""), equipmentName(item.type), formatNumber(item.units, 0),
            formatNumber(item.totalProductivity) + " m³/jam (" + fmtBasis(item.workVolumeBasis) + ")", formatNumber(item.durationDays) + " hari", formatMoney(item.totalCost)
        ]));
        return { keys, summary, equipment };
    }

    function makeNarrative(project, data) {
        const fleet = data.fleetCurrent ? data.results.fleet || {} : {};
        if (window.ExcabaseReportNarrative?.build) return window.ExcabaseReportNarrative.build({
            equipment: data.equipment, fleet, longestDuration: data.longestDuration, totalCost: data.totalCost, totalUnits: data.totalUnits
        });
        return { analysis: [], conclusion: [] };
    }

    function makeFilename(project) {
        const name = String(project.name || "Proyek_EXCABASE").replace(/[\\/:*?"<>|]/g, "-").trim().slice(0, 80);
        return "Laporan_Perencanaan_Alat_Berat_" + (name || "Proyek") + ".pdf";
    }

    async function generate(project) {
        if (!window.jspdf?.jsPDF) throw new Error("Library PDF belum termuat. Muat ulang halaman lalu coba kembali.");
        if (typeof window.jspdf.jsPDF.API.autoTable !== "function") throw new Error("Plugin tabel PDF belum termuat. Muat ulang halaman lalu coba kembali.");
        const data = currentResults(project); const issuedAt = formatDate(new Date());
        const doc = new window.jspdf.jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true, putOnlyUsedFonts: true });
        loadFont(doc);
        doc.setProperties({ title: "Laporan Hasil Perencanaan Alat Berat - " + safeText(project.name), subject: "Laporan perencanaan teknik sipil EXCABASE", author: "EXCABASE", creator: "EXCABASE" });
        addCover(doc, project, issuedAt);
        const state = { y: PAGE.top };
        doc.addPage("a4", "portrait");

        sectionTitle(doc, "IDENTITAS DAN RINGKASAN PROYEK", state);
        keyValueTable(doc, identityRows(project, data, issuedAt), state);
        const summaryRows = [];
        const earthRows = volumeRows(project, data.results.earthwork || {});
        const earthValue = earthRows.find(row => row[0] === "Volume kondisi asli");
        if (earthValue) summaryRows.push(["Volume pekerjaan", earthValue[1]]);
        if (data.equipment.length) {
            summaryRows.push(["Kebutuhan alat", formatNumber(data.totalUnits, 0) + " unit pada " + data.equipment.length + " baris estimasi"]);
            summaryRows.push(["Biaya operasional estimasi", formatMoney(data.totalCost)]);
            summaryRows.push(["Durasi estimasi", formatNumber(data.longestDuration) + " hari (alat terlama)"]);
        }
        if (data.productivity.length) summaryRows.push(["Produktivitas tersimpan", data.productivity.map(item => equipmentName(item.type) + ": " + formatNumber(item.result.hourly) + " m³/jam (" + fmtBasis(item.result.volumeBasis) + ")").join("; ")]);
        const selectedFleet = data.fleetCurrent ? data.results.fleet?.scenarios?.[data.results.fleet?.selectedScenario] : null;
        if (selectedFleet) summaryRows.push(["Skenario armada terpilih", (scenarios[data.results.fleet.selectedScenario] || data.results.fleet.selectedScenario) + " — " + formatNumber(selectedFleet.totalUnits, 0) + " unit; " + formatNumber(selectedFleet.longestEquipmentDuration) + " hari; " + formatMoney(selectedFleet.totalCost)]);
        if (!data.estimateCurrent && data.results.estimate?.equipment?.length) summaryRows.push(["Status estimasi", "Perhitungan tersimpan sudah berubah; rincian tidak disajikan sebagai hasil terkini."]);
        if (!data.fleetCurrent && data.results.fleet) summaryRows.push(["Status simulasi", "Estimasi acuan berubah; hasil simulasi lama tidak disajikan."]);
        if (!summaryRows.length) summaryRows.push(["Hasil perhitungan", "Belum ada hasil modul yang dapat diringkas."]);
        keyValueTable(doc, summaryRows, state);

        sectionTitle(doc, "BAB I — PENDAHULUAN", state);
        paragraph(doc, "Laporan ini menyajikan data dan hasil modul perencanaan alat berat yang tersimpan pada Proyek Aktif EXCABASE. Dokumen disusun untuk menelusuri parameter, rumus modul, dan keluaran perencanaan yang tersedia.", state);
        paragraph(doc, "Tujuan laporan adalah merangkum volume pekerjaan, produktivitas alat, estimasi kebutuhan unit, durasi, biaya operasional, dan simulasi armada apabila hasilnya tersedia.", state);
        paragraph(doc, "Ruang lingkup mengikuti modul yang telah dihitung dan disimpan. Perhitungan tidak dijalankan ulang saat dokumen dibuat; nilai hasil diambil dari snapshot proyek.", state);

        sectionTitle(doc, "BAB II — DATA PERENCANAAN", state);
        keyValueTable(doc, identityRows(project, data, issuedAt), state);
        const dataRows = [["Status hasil estimasi", data.estimateCurrent ? "Terkini" : "Belum tersedia atau tidak terkini"], ["Jumlah alat dalam estimasi", data.estimateCurrent ? formatNumber(data.equipment.length, 0) + " baris" : "Tidak disajikan"]];
        if (data.results.earthwork?.parameterSource) dataRows.push(["Sumber parameter volume", data.results.earthwork.parameterSource]);
        if (data.results.earthwork?.sourceNote) dataRows.push(["Catatan parameter volume", data.results.earthwork.sourceNote]);
        if (finite(project.haulDistanceKm)) dataRows.push(["Jarak angkut proyek", formatNumber(project.haulDistanceKm) + " km"]);
        keyValueTable(doc, dataRows, state);

        if (earthRows.length) {
            sectionTitle(doc, "BAB III — PERHITUNGAN VOLUME PEKERJAAN", state);
            paragraph(doc, data.results.earthwork
                ? "Rincian berikut menyalin nilai hasil volume dan faktor yang tersimpan. Konversi ditampilkan hanya jika hasil konversi tersedia."
                : "Volume BCM berikut adalah data masukan pada identitas proyek. Hasil konversi volume belum tersedia pada Proyek Aktif.", state);
            keyValueTable(doc, earthRows.map(row => [row[0], row[1] + (row[2] ? " — " + row[2] : "")]), state);
            if (finite(data.results.earthwork?.lcm)) paragraph(doc, "Tahap konversi kondisi asli ke kondisi lepas: LCM = BCM × (1 + Swell Factor / 100). Hasil yang tercantum: " + formatNumber(data.results.earthwork.lcm) + " m³.", state);
            if (finite(data.results.earthwork?.ccm)) paragraph(doc, "Tahap konversi kondisi asli ke kondisi padat: CCM = BCM × (1 − Shrinkage Factor / 100). Hasil yang tercantum: " + formatNumber(data.results.earthwork.ccm) + " m³.", state);
        }

        if (data.productivity.length) {
            sectionTitle(doc, "BAB IV — ANALISIS PRODUKTIVITAS ALAT BERAT", state);
            paragraph(doc, "Produktivitas di bawah dibatasi pada alat yang dipilih atau tercantum dalam estimasi Proyek Aktif. Parameter input dan hasil kalkulator ditampilkan dari penyimpanan proyek. Aplikasi tidak menyimpan snapshot input pada waktu hasil dihitung, sehingga kesesuaian input terakhir dengan hasil tersimpan tidak dapat diverifikasi dari data yang tersedia.", state);
            data.productivity.forEach(item => {
                sectionTitle(doc, equipmentName(item.type), state);
                keyValueTable(doc, productivityFormulaRows(item), state);
            });
        }

        if (data.estimateCurrent && data.equipment.length) {
            sectionTitle(doc, "BAB V — ESTIMASI KEBUTUHAN ALAT, WAKTU, DAN BIAYA", state);
            paragraph(doc, "Daftar alat mengikuti project.results.estimate.equipment yang dinyatakan terkini oleh validasi EXCABASE.", state);
            const estimate = estimateRows(project, data);
            wideTable(doc, "Rekapitulasi Estimasi Alat Berat", [["Jenis alat", "Merek / model", "Jumlah", "Volume pekerjaan", "Produktivitas total", "Durasi", "Tarif per unit", "Biaya operasional"]], estimate.body, state);
            if (data.results.estimate?.calculatedAt) paragraph(doc, "Waktu perhitungan estimasi: " + formatDate(data.results.estimate.calculatedAt) + ".", state);
        }

        const fleet = data.fleetCurrent ? data.results.fleet : null;
        const fleetOutput = fleet?.scenarios ? scenarioData(fleet, project.targetDays) : null;
        if (fleetOutput?.keys.length) {
            sectionTitle(doc, "BAB VI — SIMULASI DAN PERBANDINGAN ARMADA", state);
            if (fleet.targetDays) paragraph(doc, "Target durasi simulasi: " + formatNumber(fleet.targetDays) + " hari; jam kerja: " + formatNumber(fleet.workHoursPerDay) + " jam/hari.", state);
            if (fleet.selectedScenario) paragraph(doc, "Skenario pilihan pengguna: " + (scenarios[fleet.selectedScenario] || fleet.selectedScenario) + ".", state);
            keyValueTable(doc, fleetOutput.summary, state, { head: [["Skenario", "Jumlah unit", "Durasi alat terlama", "Biaya operasional", "Indikator target"]] });
            const configurationRows = fleetOutput.keys.map(key => {
                const config = fleet.configurations?.[key] || {};
                const details = Object.entries(config).filter(([, units]) => finite(units)).map(([type, units]) => equipmentName(type) + ": " + formatNumber(units, 0) + " unit");
                return ["Konfigurasi " + (scenarios[key] || key), details.length ? details.join("; ") : "Data konfigurasi tidak tersedia"];
            });
            if (configurationRows.length) keyValueTable(doc, configurationRows, state, { head: [["Konfigurasi armada", "Jumlah alat"]] });
            if (fleetOutput.equipment.length) wideTable(doc, "Rincian Alat pada Setiap Skenario", [["Skenario", "Jenis alat", "Unit", "Produktivitas", "Durasi", "Biaya"]], fleetOutput.equipment, state);
        }

        const narrative = makeNarrative(project, data);
        if (narrative.analysis?.length) {
            sectionTitle(doc, "BAB VII — ANALISIS DAN EVALUASI", state);
            narrative.analysis.forEach(text => paragraph(doc, text, state));
        }
        if (narrative.conclusion?.length) {
            sectionTitle(doc, "BAB VIII — KESIMPULAN", state);
            narrative.conclusion.forEach(text => paragraph(doc, text, state));
        }

        const appendixRows = [];
        if (data.results.earthwork?.calculatedAt) appendixRows.push(["Volume pekerjaan", "Dihitung " + formatDate(data.results.earthwork.calculatedAt)]);
        if (data.results.estimate?.calculatedAt) appendixRows.push(["Estimasi", "Dihitung " + formatDate(data.results.estimate.calculatedAt)]);
        if (fleet?.calculatedAt) appendixRows.push(["Simulasi armada", "Dihitung " + formatDate(fleet.calculatedAt)]);
        data.productivity.forEach(item => {
            if (item.result.calculatedAt) appendixRows.push(["Produktivitas " + equipmentName(item.type), "Dihitung " + formatDate(item.result.calculatedAt)]);
            appendixRows.push(["Rumus " + equipmentName(item.type), formulas[item.type] || "Rumus tidak tersedia pada data modul."]);
        });
        if (appendixRows.length) {
            sectionTitle(doc, "LAMPIRAN — RUMUS DAN WAKTU PERHITUNGAN", state);
            appendixRows.push(["Tahapan estimasi", "Produktivitas dan jumlah unit tersimpan → produktivitas total = produktivitas per unit × jumlah unit → durasi jam = volume kerja / produktivitas total → durasi hari = durasi jam / jam kerja harian → biaya operasi = durasi jam × biaya per jam total."]);
            keyValueTable(doc, appendixRows, state);
        }

        addHeaderFooter(doc, project, issuedAt);
        doc.save(makeFilename(project));
    }

    function init() {
        const button = document.getElementById("downloadReportPdfBtn");
        const status = document.getElementById("reportPdfStatus");
        if (!button || button.dataset.pdfReady) return;
        button.dataset.pdfReady = "true";
        button.addEventListener("click", async () => {
            if (busy) return;
            busy = true; button.disabled = true;
            if (status) status.textContent = "Menyusun dokumen laporan PDF…";
            try {
                const project = getProject();
                if (!project?.id) throw new Error("Tidak ada Proyek Aktif yang dapat dibuatkan laporan.");
                await generate(project);
                if (status) status.textContent = "Laporan PDF berhasil dibuat.";
            } catch (error) {
                if (status) status.textContent = error?.message || "Laporan PDF gagal dibuat. Coba kembali.";
                console.error("Gagal membuat laporan PDF EXCABASE:", error);
            } finally { busy = false; button.disabled = false; }
        });
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
    else init();
})();

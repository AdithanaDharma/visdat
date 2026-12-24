(() => {
  "use strict";

  const PALETTES = {
    light: {
      "core-1": "#0F6B5B",
      "core-2": "#4A5568",
      accent: "#B84A1A",
      "cat-1": "#3D454F",
      "cat-2": "#607082",
      "cat-3": "#1E6082",
      "cat-4": "#6B4E71",
      "cat-5": "#0F6B5B",
      "cat-6": "#B84A1A",
      "cat-7": "#876445",
      "cat-8": "#557233",
      textPrimary: "#1C1B18",
      textSecondary: "#524E46",
      grid: "#E2DDD1",
      panelBg: "#FFFFFF",
      tooltipBg: "#1C1B18",
      tooltipText: "#F6F4EE",
    },
    dark: {
      "core-1": "#3CC5AA",
      "core-2": "#9CA8B8",
      accent: "#F08A4B",
      "cat-1": "#8D99A8",
      "cat-2": "#B4C0CE",
      "cat-3": "#4FA8D5",
      "cat-4": "#B893C0",
      "cat-5": "#3CC5AA",
      "cat-6": "#F08A4B",
      "cat-7": "#C59B76",
      "cat-8": "#93B864",
      textPrimary: "#F2EFE9",
      textSecondary: "#B8B2A6",
      grid: "#322F29",
      panelBg: "#1E1D1A",
      tooltipBg: "#F2EFE9",
      tooltipText: "#141412",
    },
  };

  const SERIES_TOKENS = ["core-1", "core-2", "accent"];
  const PIE_TOKENS = ["cat-1", "cat-2", "cat-3", "cat-4", "cat-5", "cat-6", "cat-7", "cat-8"];
  const NUM_FMT = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });
  const PCT_FMT = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  const state = {
    theme: "light",
    defaultDataset: null,
    dataset: null,
    isCustomDataset: false,
    selectedEntity: "",
    selectedPeriod: "",
    charts: { line: null, bar: null, pie: null },
    parsedCsv: null,
    dialogReturnFocus: null,
  };

  const dom = {
    headerSourceShort: document.getElementById("header-source-short"),
    customBadge: document.getElementById("custom-dataset-badge"),
    navToggleBtn: document.getElementById("nav-toggle-btn"),
    sectionNav: document.getElementById("section-nav"),
    dashboardTitle: document.getElementById("dashboard-title"),
    dashboardSubtitle: document.getElementById("dashboard-subtitle"),
    entityLabel: document.getElementById("entity-select-label"),
    periodLabel: document.getElementById("period-select-label"),
    entitySelect: document.getElementById("entity-select"),
    periodSelect: document.getElementById("period-select"),
    openSwapBtn: document.getElementById("open-swap-btn"),
    exportCsvBtn: document.getElementById("export-csv-btn"),
    themeToggleBtn: document.getElementById("theme-toggle-btn"),
    statusAnnouncer: document.getElementById("status-announcer"),
    stateLoading: document.getElementById("state-loading"),
    loadingMessage: document.getElementById("loading-message"),
    stateError: document.getElementById("state-error"),
    errorMessage: document.getElementById("error-message"),
    retryLoadBtn: document.getElementById("retry-load-btn"),
    errorOpenSwapBtn: document.getElementById("error-open-swap-btn"),
    dashboardContent: document.getElementById("dashboard-content"),
    lineTitle: document.getElementById("line-chart-title"),
    lineDesc: document.getElementById("line-chart-desc"),
    lineEmpty: document.getElementById("line-empty"),
    lineEmptyMsg: document.getElementById("line-empty-msg"),
    lineEmptyAction: document.getElementById("line-empty-action"),
    lineStage: document.getElementById("line-stage"),
    lineCanvas: document.getElementById("line-chart"),
    lineSummary: document.getElementById("line-chart-summary"),
    summaryContext: document.getElementById("summary-context"),
    metricTotalLabel: document.getElementById("metric-total-label"),
    metricTotalValue: document.getElementById("metric-total-value"),
    metricTotalNote: document.getElementById("metric-total-note"),
    metricShareLabel: document.getElementById("metric-share-label"),
    metricShareValue: document.getElementById("metric-share-value"),
    metricShareNote: document.getElementById("metric-share-note"),
    metricDominantLabel: document.getElementById("metric-dominant-label"),
    metricDominantValue: document.getElementById("metric-dominant-value"),
    metricDominantNote: document.getElementById("metric-dominant-note"),
    railCustomActions: document.getElementById("rail-custom-actions"),
    railDownloadJsonBtn: document.getElementById("rail-download-json-btn"),
    railResetBtn: document.getElementById("rail-reset-btn"),
    barTitle: document.getElementById("bar-chart-title"),
    barDesc: document.getElementById("bar-chart-desc"),
    barEmpty: document.getElementById("bar-empty"),
    barEmptyMsg: document.getElementById("bar-empty-msg"),
    barEmptyAction: document.getElementById("bar-empty-action"),
    barStage: document.getElementById("bar-stage"),
    barCanvas: document.getElementById("bar-chart"),
    barSummary: document.getElementById("bar-chart-summary"),
    pieTitle: document.getElementById("pie-chart-title"),
    pieDesc: document.getElementById("pie-chart-desc"),
    pieEmpty: document.getElementById("pie-empty"),
    pieEmptyMsg: document.getElementById("pie-empty-msg"),
    pieEmptyAction: document.getElementById("pie-empty-action"),
    pieStage: document.getElementById("pie-stage"),
    pieCanvas: document.getElementById("pie-chart"),
    pieSummary: document.getElementById("pie-chart-summary"),
    pieLegend: document.getElementById("pie-legend"),
    tableTitle: document.getElementById("table-title"),
    tableDesc: document.getElementById("table-desc"),
    tableCaption: document.getElementById("table-caption"),
    tableHead: document.getElementById("data-table-head"),
    tableBody: document.getElementById("data-table-body"),
    footerSourceLine: document.getElementById("footer-source-line"),
    footerUnitNote: document.getElementById("footer-unit-note"),
    swapDialog: document.getElementById("swap-dialog"),
    closeSwapBtn: document.getElementById("close-swap-btn"),
    tabCsv: document.getElementById("tab-csv"),
    tabJson: document.getElementById("tab-json"),
    panelCsv: document.getElementById("panel-csv"),
    panelJson: document.getElementById("panel-json"),
    swapError: document.getElementById("swap-error"),
    swapStatus: document.getElementById("swap-status"),
    csvFileInput: document.getElementById("csv-file-input"),
    csvMappingForm: document.getElementById("csv-mapping-form"),
    mapTitle: document.getElementById("map-title"),
    mapUnit: document.getElementById("map-unit"),
    mapSource: document.getElementById("map-source"),
    mapEntityCol: document.getElementById("map-entity-col"),
    mapPeriodCol: document.getElementById("map-period-col"),
    mapLine1: document.getElementById("map-line-1"),
    mapLine2: document.getElementById("map-line-2"),
    mapPieColumns: document.getElementById("map-pie-columns"),
    jsonFileInput: document.getElementById("json-file-input"),
    downloadDatasetJsonBtn: document.getElementById("download-dataset-json-btn"),
    resetDatasetBtn: document.getElementById("reset-dataset-btn"),
  };

  function announce(message) {
    dom.statusAnnouncer.textContent = "";
    requestAnimationFrame(() => {
      dom.statusAnnouncer.textContent = message;
    });
  }

  function getPalette() {
    return PALETTES[state.theme] || PALETTES.light;
  }

  function resolveTokenColor(token, fallbackIndex = 0) {
    const palette = getPalette();
    if (token && palette[token]) {
      return palette[token];
    }
    const fallbackKey = PIE_TOKENS[fallbackIndex % PIE_TOKENS.length];
    return palette[fallbackKey];
  }

  function formatNumber(value) {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      return "-";
    }
    return NUM_FMT.format(value);
  }

  function formatPercent(value) {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      return "-";
    }
    return `${PCT_FMT.format(value)}%`;
  }

  function interpolateTemplate(template, vars) {
    return String(template || "").replace(/\{(\w+)\}/g, (_, key) =>
      vars[key] !== undefined ? String(vars[key]) : `{${key}}`
    );
  }

  function getEntityLabel(entityId) {
    const found = state.dataset.entities.find((e) => String(e.id) === String(entityId));
    return found ? found.label : String(entityId);
  }

  function findRecord(entityId, period) {
    return state.dataset.records.find(
      (r) => String(r.entity) === String(entityId) && String(r.period) === String(period)
    );
  }

  function getTotalValue(record) {
    if (!record) return null;
    const totalKey = state.dataset.meta.totalKey || "total";
    if (typeof record[totalKey] === "number" && Number.isFinite(record[totalKey])) {
      return record[totalKey];
    }
    const sliceSum = state.dataset.charts.pie.slices.reduce((acc, s) => {
      const val = record[s.key];
      return acc + (typeof val === "number" && Number.isFinite(val) && val > 0 ? val : 0);
    }, 0);
    return sliceSum > 0 ? sliceSum : null;
  }

  function validateDataset(data) {
    const errors = [];
    if (!data || typeof data !== "object") {
      return { ok: false, errors: ["Berkas JSON harus berupa objek."] };
    }
    if (!data.meta || typeof data.meta.title !== "string" || !data.meta.title.trim()) {
      errors.push("Bagian meta.title wajib diisi.");
    }
    if (!Array.isArray(data.entities) || data.entities.length === 0) {
      errors.push("Daftar entities harus berisi minimal 1 kategori/entitas.");
    }
    if (!Array.isArray(data.periods) || data.periods.length === 0) {
      errors.push("Daftar periods harus berisi minimal 1 periode.");
    }
    if (!Array.isArray(data.records) || data.records.length === 0) {
      errors.push("Daftar records tidak boleh kosong.");
    }
    if (!data.charts || typeof data.charts !== "object") {
      errors.push("Konfigurasi charts (line, bar, pie) wajib tersedia.");
    } else {
      if (!data.charts.line || !Array.isArray(data.charts.line.series) || data.charts.line.series.length === 0) {
        errors.push("Konfigurasi charts.line.series wajib memiliki minimal 1 seri.");
      }
      if (!data.charts.bar || !Array.isArray(data.charts.bar.series) || data.charts.bar.series.length === 0) {
        errors.push("Konfigurasi charts.bar.series wajib memiliki minimal 1 seri.");
      }
      if (!data.charts.pie || !Array.isArray(data.charts.pie.slices) || data.charts.pie.slices.length < 2) {
        errors.push("Konfigurasi charts.pie.slices wajib memiliki minimal 2 komponen.");
      }
    }
    return { ok: errors.length === 0, errors };
  }

  function setGlobalView(mode, errorText = "") {
    dom.stateLoading.hidden = mode !== "loading";
    dom.stateError.hidden = mode !== "error";
    dom.dashboardContent.hidden = mode !== "ready";
    const controlsDisabled = mode !== "ready";
    dom.entitySelect.disabled = controlsDisabled;
    dom.periodSelect.disabled = controlsDisabled;
    dom.exportCsvBtn.disabled = controlsDisabled;
    if (mode === "error" && errorText) {
      dom.errorMessage.textContent = errorText;
    }
  }

  function applyTheme(theme, shouldRender = true) {
    state.theme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", state.theme);
    dom.themeToggleBtn.setAttribute("aria-pressed", String(state.theme === "dark"));
    dom.themeToggleBtn.textContent = state.theme === "dark" ? "Mode Terang" : "Mode Gelap";
    try {
      localStorage.setItem("dashboard-theme", state.theme);
    } catch (_) {
      // Ignore storage failures in restricted browser privacy modes.
    }
    if (shouldRender && state.dataset) {
      renderAllCharts();
    }
  }

  function initTheme() {
    let saved = "light";
    try {
      const stored = localStorage.getItem("dashboard-theme");
      if (stored === "dark" || stored === "light") {
        saved = stored;
      }
    } catch (_) {
      saved = "light";
    }
    applyTheme(saved, false);
  }

  function populateSelectors() {
    const { entities, periods, meta } = state.dataset;
    dom.entityLabel.textContent = meta.entityLabel || "Kategori";
    dom.periodLabel.textContent = meta.periodLabel || "Periode";

    dom.entitySelect.innerHTML = "";
    entities.forEach((entity) => {
      const opt = document.createElement("option");
      opt.value = String(entity.id);
      opt.textContent = entity.label;
      dom.entitySelect.appendChild(opt);
    });

    dom.periodSelect.innerHTML = "";
    [...periods].reverse().forEach((period) => {
      const opt = document.createElement("option");
      opt.value = String(period);
      opt.textContent = String(period);
      dom.periodSelect.appendChild(opt);
    });

    const defaultEntity = entities.some((e) => String(e.id) === String(meta.defaultEntity))
      ? String(meta.defaultEntity)
      : String(entities[0].id);
    const defaultPeriod = periods.some((p) => String(p) === String(meta.defaultPeriod))
      ? String(meta.defaultPeriod)
      : String(periods[periods.length - 1]);

    state.selectedEntity = defaultEntity;
    state.selectedPeriod = defaultPeriod;
    dom.entitySelect.value = state.selectedEntity;
    dom.periodSelect.value = state.selectedPeriod;
  }

  function renderMetadataChrome() {
    const { meta } = state.dataset;
    document.title = meta.title;
    dom.dashboardTitle.textContent = meta.title;
    dom.dashboardSubtitle.textContent = meta.subtitle || "";
    dom.headerSourceShort.textContent = meta.sourceName || "Dataset Terbuka";

    dom.customBadge.hidden = !state.isCustomDataset;
    dom.railCustomActions.hidden = !state.isCustomDataset;
    dom.resetDatasetBtn.hidden = !state.isCustomDataset;

    dom.footerSourceLine.innerHTML = "";
    if (meta.sourceUrl && /^https?:\/\//i.test(meta.sourceUrl)) {
      const link = document.createElement("a");
      link.href = meta.sourceUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = meta.sourceName || meta.sourceUrl;
      dom.footerSourceLine.appendChild(link);
    } else {
      dom.footerSourceLine.textContent = meta.sourceName || "Dataset lokal";
    }

    if (meta.extractedDate) {
      const sep = document.createTextNode(` (diperbarui ${meta.extractedDate})`);
      dom.footerSourceLine.appendChild(sep);
    }

    dom.footerUnitNote.textContent = meta.unitNote || (meta.unit ? `Satuan nilai: ${meta.unit}` : "");
  }

  function findBestPeriodForEntity(entityId, checkFn) {
    const periodsDesc = [...state.dataset.periods].reverse();
    for (const period of periodsDesc) {
      const rec = findRecord(entityId, period);
      if (rec && checkFn(rec)) {
        return String(period);
      }
    }
    return null;
  }

  function renderSummaryRail() {
    const { meta, periods, charts } = state.dataset;
    const unit = meta.unit ? ` ${meta.unit}` : "";
    const entityLabel = getEntityLabel(state.selectedEntity);
    const record = findRecord(state.selectedEntity, state.selectedPeriod);
    dom.summaryContext.textContent = `${entityLabel}, ${meta.periodLabel || "Periode"} ${state.selectedPeriod}`;

    dom.metricTotalLabel.textContent = `Total (${meta.unit || "Nilai"})`;
    const totalVal = getTotalValue(record);
    if (totalVal !== null) {
      dom.metricTotalValue.textContent = `${formatNumber(totalVal)}${unit}`;
      dom.metricTotalNote.textContent = `Nilai total tercatat pada ${state.selectedPeriod}.`;
    } else {
      dom.metricTotalValue.textContent = "Data tidak tersedia";
      dom.metricTotalNote.textContent = `Tidak ada catatan total untuk ${entityLabel} pada ${state.selectedPeriod}.`;
    }

    const shareKey = meta.primaryShareKey || charts.line.series[0].key;
    const shareSeries = charts.line.series.find((s) => s.key === shareKey) || charts.line.series[0];
    dom.metricShareLabel.textContent = meta.primaryShareLabel || `Pangsa ${shareSeries.label}`;

    const shareRaw = record && typeof record[shareKey] === "number" ? record[shareKey] : null;
    if (shareRaw !== null && totalVal && totalVal > 0) {
      const currentPct = (shareRaw / totalVal) * 100;
      dom.metricShareValue.textContent = formatPercent(currentPct);

      const earliestPeriod = periods.find((p) => {
        const r = findRecord(state.selectedEntity, p);
        const t = getTotalValue(r);
        return r && typeof r[shareKey] === "number" && t && t > 0;
      });
      if (earliestPeriod !== undefined && String(earliestPeriod) !== String(state.selectedPeriod)) {
        const baseRec = findRecord(state.selectedEntity, earliestPeriod);
        const basePct = (baseRec[shareKey] / getTotalValue(baseRec)) * 100;
        const rawDiff = currentPct - basePct;
        const diff = Math.abs(rawDiff) < 0.05 ? 0 : rawDiff;
        const sign = diff > 0 ? "+" : "";
        dom.metricShareNote.textContent = `${sign}${PCT_FMT.format(diff)} poin persen dibanding ${earliestPeriod} (${formatPercent(basePct)}).`;
      } else {
        dom.metricShareNote.textContent = `${formatNumber(shareRaw)}${unit} pada periode awal tersedia.`;
      }
    } else {
      dom.metricShareValue.textContent = "-";
      dom.metricShareNote.textContent = "Proporsi tidak dapat dihitung pada periode ini.";
    }

    dom.metricDominantLabel.textContent = meta.dominantLabel || "Komponen Dominan";
    if (record) {
      const sliceValues = charts.pie.slices
        .map((s) => ({ label: s.label, value: record[s.key] }))
        .filter((item) => typeof item.value === "number" && Number.isFinite(item.value) && item.value > 0)
        .sort((a, b) => b.value - a.value);

      if (sliceValues.length > 0) {
        const top = sliceValues[0];
        const denom = totalVal && totalVal > 0 ? totalVal : sliceValues.reduce((sum, x) => sum + x.value, 0);
        const topPct = denom > 0 ? (top.value / denom) * 100 : null;
        dom.metricDominantValue.textContent = top.label;
        dom.metricDominantNote.textContent = `${formatNumber(top.value)}${unit}${topPct !== null ? ` (${formatPercent(topPct)})` : ""}`;
      } else {
        dom.metricDominantValue.textContent = "-";
        dom.metricDominantNote.textContent = "Rincian komposisi kosong pada periode ini.";
      }
    } else {
      dom.metricDominantValue.textContent = "-";
      dom.metricDominantNote.textContent = "Tidak ada data komponen pada periode ini.";
    }
  }

  function destroyChart(key) {
    if (state.charts[key]) {
      state.charts[key].destroy();
      state.charts[key] = null;
    }
  }

  function renderLineChart() {
    const { periods, charts, meta } = state.dataset;
    const cfg = charts.line;
    const palette = getPalette();
    const entityLabel = getEntityLabel(state.selectedEntity);
    const unit = meta.unit ? ` ${meta.unit}` : "";

    dom.lineTitle.textContent = interpolateTemplate(cfg.titleTemplate, {
      entity: entityLabel,
      period: state.selectedPeriod,
      startPeriod: periods[0],
      endPeriod: periods[periods.length - 1],
    });
    dom.lineDesc.textContent = cfg.description || "";

    const seriesDatasets = cfg.series.map((s, idx) => {
      const color = resolveTokenColor(s.colorToken, idx);
      const dataPoints = periods.map((p) => {
        const rec = findRecord(state.selectedEntity, p);
        const val = rec ? rec[s.key] : null;
        return typeof val === "number" && Number.isFinite(val) ? val : null;
      });
      return {
        label: s.label,
        data: dataPoints,
        borderColor: color,
        backgroundColor: color,
        borderWidth: 2.5,
        tension: 0.16,
        spanGaps: false,
        pointRadius: (ctx) => (String(periods[ctx.dataIndex]) === String(state.selectedPeriod) ? 6 : 2.5),
        pointHoverRadius: 6,
        pointBorderColor: palette.panelBg,
        pointBorderWidth: 1.5,
      };
    });

    const hasAnyPoint = seriesDatasets.some((ds) => ds.data.some((v) => v !== null));
    destroyChart("line");

    if (!hasAnyPoint) {
      dom.lineEmpty.hidden = false;
      dom.lineStage.hidden = true;
      dom.lineEmptyMsg.textContent = `Tidak ada catatan deret waktu untuk ${entityLabel} pada rentang ${periods[0]}-${periods[periods.length - 1]}.`;
      dom.lineSummary.textContent = dom.lineEmptyMsg.textContent;
      return;
    }

    dom.lineEmpty.hidden = true;
    dom.lineStage.hidden = false;

    const latestSummaries = seriesDatasets.map((ds) => {
      const idx = periods.findIndex((p) => String(p) === String(state.selectedPeriod));
      const v = idx >= 0 ? ds.data[idx] : null;
      return `${ds.label}: ${formatNumber(v)}${unit}`;
    });
    dom.lineSummary.textContent = `Grafik garis ${entityLabel} dari ${periods[0]} hingga ${periods[periods.length - 1]}. Pada ${state.selectedPeriod}: ${latestSummaries.join(", ")}.`;

    state.charts.line = new Chart(dom.lineCanvas, {
      type: "line",
      data: {
        labels: periods.map(String),
        datasets: seriesDatasets,
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: {
            position: "top",
            align: "start",
            labels: {
              color: palette.textPrimary,
              boxWidth: 14,
              boxHeight: 3,
              padding: 16,
              font: { family: "IBM Plex Sans, sans-serif", size: 12, weight: "600" },
            },
          },
          tooltip: {
            backgroundColor: palette.tooltipBg,
            titleColor: palette.tooltipText,
            bodyColor: palette.tooltipText,
            padding: 10,
            cornerRadius: 4,
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ${formatNumber(ctx.parsed.y)}${unit}`,
            },
          },
        },
        scales: {
          x: {
            title: {
              display: Boolean(cfg.xAxisLabel),
              text: cfg.xAxisLabel || "",
              color: palette.textSecondary,
              font: { family: "IBM Plex Sans, sans-serif", size: 12, weight: "600" },
            },
            ticks: {
              color: palette.textSecondary,
              maxRotation: 0,
              autoSkipPadding: 14,
              font: { family: "IBM Plex Sans, sans-serif", size: 11 },
            },
            grid: { display: false },
          },
          y: {
            beginAtZero: true,
            title: {
              display: Boolean(cfg.yAxisLabel),
              text: cfg.yAxisLabel || "",
              color: palette.textSecondary,
              font: { family: "IBM Plex Sans, sans-serif", size: 12, weight: "600" },
            },
            ticks: {
              color: palette.textSecondary,
              font: { family: "IBM Plex Sans, sans-serif", size: 11 },
              callback: (value) => formatNumber(Number(value)),
            },
            grid: { color: palette.grid },
          },
        },
      },
    });
  }

  function getComparisonEntities() {
    const { charts, entities } = state.dataset;
    const configured = charts.bar.compareEntities;
    if (Array.isArray(configured) && configured.length > 0) {
      return configured.filter((id) => entities.some((e) => String(e.id) === String(id)));
    }
    const nonAgg = entities.filter((e) => !e.isAggregate).map((e) => e.id);
    return (nonAgg.length > 0 ? nonAgg : entities.map((e) => e.id)).slice(0, 10);
  }

  function renderBarChart() {
    const { charts, meta } = state.dataset;
    const cfg = charts.bar;
    const palette = getPalette();
    const unit = meta.unit ? ` ${meta.unit}` : "";

    dom.barTitle.textContent = interpolateTemplate(cfg.titleTemplate, {
      entity: getEntityLabel(state.selectedEntity),
      period: state.selectedPeriod,
    });
    dom.barDesc.textContent = cfg.description || "";

    const compareIds = getComparisonEntities();
    const rows = compareIds
      .map((id) => {
        const rec = findRecord(id, state.selectedPeriod);
        if (!rec) return null;
        const primaryVals = cfg.series.map((s) => (typeof rec[s.key] === "number" ? rec[s.key] : 0));
        const sortScore = getTotalValue(rec) ?? primaryVals.reduce((a, b) => a + b, 0);
        return { id: String(id), label: getEntityLabel(id), rec, sortScore };
      })
      .filter((row) => row !== null && row.sortScore > 0)
      .sort((a, b) => b.sortScore - a.sortScore);

    destroyChart("bar");

    if (rows.length === 0) {
      dom.barEmpty.hidden = false;
      dom.barStage.hidden = true;
      dom.barEmptyMsg.textContent = `Tidak ada data perbandingan kategori pada ${meta.periodLabel || "periode"} ${state.selectedPeriod}.`;
      dom.barSummary.textContent = dom.barEmptyMsg.textContent;
      return;
    }

    dom.barEmpty.hidden = true;
    dom.barStage.hidden = false;

    const labels = rows.map((r) => (r.id === String(state.selectedEntity) ? `${r.label} *` : r.label));
    const datasets = cfg.series.map((s, idx) => {
      const baseColor = resolveTokenColor(s.colorToken, idx);
      return {
        label: s.label,
        data: rows.map((r) => {
          const val = r.rec[s.key];
          return typeof val === "number" && Number.isFinite(val) ? val : 0;
        }),
        backgroundColor: baseColor,
        borderColor: rows.map((r) => (r.id === String(state.selectedEntity) ? palette.accent : baseColor)),
        borderWidth: rows.map((r) => (r.id === String(state.selectedEntity) ? 2 : 0)),
        borderSkipped: false,
        borderRadius: 2,
      };
    });

    const topRow = rows[0];
    dom.barSummary.textContent = `Grafik batang perbandingan ${rows.length} kategori pada ${state.selectedPeriod}. Tertinggi: ${topRow.label} (${formatNumber(topRow.sortScore)}${unit}).`;

    state.charts.bar = new Chart(dom.barCanvas, {
      type: "bar",
      data: { labels, datasets },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: "index", axis: "y", intersect: false },
        plugins: {
          legend: {
            position: "top",
            align: "start",
            labels: {
              color: palette.textPrimary,
              boxWidth: 12,
              boxHeight: 12,
              padding: 14,
              font: { family: "IBM Plex Sans, sans-serif", size: 12, weight: "600" },
            },
          },
          tooltip: {
            backgroundColor: palette.tooltipBg,
            titleColor: palette.tooltipText,
            bodyColor: palette.tooltipText,
            padding: 10,
            cornerRadius: 4,
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ${formatNumber(ctx.parsed.x)}${unit}`,
            },
          },
        },
        scales: {
          x: {
            stacked: cfg.series.length > 1,
            beginAtZero: true,
            title: {
              display: Boolean(cfg.xAxisLabel),
              text: cfg.xAxisLabel || "",
              color: palette.textSecondary,
              font: { family: "IBM Plex Sans, sans-serif", size: 12, weight: "600" },
            },
            ticks: {
              color: palette.textSecondary,
              font: { family: "IBM Plex Sans, sans-serif", size: 11 },
              callback: (value) => formatNumber(Number(value)),
            },
            grid: { color: palette.grid },
          },
          y: {
            stacked: cfg.series.length > 1,
            ticks: {
              color: (ctx) => {
                const row = rows[ctx.index];
                return row && row.id === String(state.selectedEntity) ? palette.accent : palette.textPrimary;
              },
              font: (ctx) => {
                const row = rows[ctx.index];
                const isSelected = row && row.id === String(state.selectedEntity);
                return {
                  family: "IBM Plex Sans, sans-serif",
                  size: 12,
                  weight: isSelected ? "700" : "500",
                };
              },
            },
            grid: { display: false },
          },
        },
      },
    });
  }

  function renderPieChart() {
    const { charts, meta } = state.dataset;
    const cfg = charts.pie;
    const palette = getPalette();
    const entityLabel = getEntityLabel(state.selectedEntity);
    const unit = meta.unit ? ` ${meta.unit}` : "";

    dom.pieTitle.textContent = interpolateTemplate(cfg.titleTemplate, {
      entity: entityLabel,
      period: state.selectedPeriod,
    });
    dom.pieDesc.textContent = cfg.description || "";

    const rec = findRecord(state.selectedEntity, state.selectedPeriod);
    const slices = rec
      ? cfg.slices
          .map((s, idx) => ({
            key: s.key,
            label: s.label,
            color: resolveTokenColor(s.colorToken, idx),
            value: rec[s.key],
          }))
          .filter((item) => typeof item.value === "number" && Number.isFinite(item.value) && item.value > 0)
          .sort((a, b) => b.value - a.value)
      : [];

    destroyChart("pie");
    dom.pieLegend.innerHTML = "";

    if (slices.length === 0) {
      dom.pieEmpty.hidden = false;
      dom.pieStage.hidden = true;
      dom.pieEmptyMsg.textContent = `Rincian komposisi untuk ${entityLabel} pada ${state.selectedPeriod} tidak tersedia di dataset.`;
      dom.pieSummary.textContent = dom.pieEmptyMsg.textContent;
      return;
    }

    dom.pieEmpty.hidden = true;
    dom.pieStage.hidden = false;

    const total = slices.reduce((sum, s) => sum + s.value, 0);
    const summaryParts = slices.map((s) => `${s.label} ${formatPercent((s.value / total) * 100)}`);
    dom.pieSummary.textContent = `Komposisi ${entityLabel} pada ${state.selectedPeriod}: ${summaryParts.join(", ")}.`;

    state.charts.pie = new Chart(dom.pieCanvas, {
      type: "pie",
      data: {
        labels: slices.map((s) => s.label),
        datasets: [
          {
            data: slices.map((s) => s.value),
            backgroundColor: slices.map((s) => s.color),
            borderColor: palette.panelBg,
            borderWidth: 2,
            hoverOffset: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: {
          // Use the structured HTML legend below for full readability on narrow viewports.
          legend: { display: false },
          tooltip: {
            backgroundColor: palette.tooltipBg,
            titleColor: palette.tooltipText,
            bodyColor: palette.tooltipText,
            padding: 10,
            cornerRadius: 4,
            callbacks: {
              label: (ctx) => {
                const val = Number(ctx.parsed);
                const pct = total > 0 ? (val / total) * 100 : 0;
                return `${ctx.label}: ${formatNumber(val)}${unit} (${formatPercent(pct)})`;
              },
            },
          },
        },
      },
    });

    slices.forEach((slice) => {
      const pct = total > 0 ? (slice.value / total) * 100 : 0;
      const li = document.createElement("li");
      li.className = "pie-legend-item";

      const swatch = document.createElement("span");
      swatch.className = "pie-swatch";
      swatch.style.backgroundColor = slice.color;
      swatch.setAttribute("aria-hidden", "true");

      const label = document.createElement("span");
      label.className = "pie-legend-label";
      label.textContent = slice.label;

      const val = document.createElement("span");
      val.className = "pie-legend-val";
      val.textContent = `${formatPercent(pct)} (${formatNumber(slice.value)}${unit})`;

      li.append(swatch, label, val);
      dom.pieLegend.appendChild(li);
    });
  }

  function renderTable() {
    const { meta, entities, charts } = state.dataset;
    const unit = meta.unit || "";
    const unitSuffix = unit ? ` (${unit})` : "";
    const shareKey = meta.primaryShareKey || charts.line.series[0].key;
    const shareSeries = charts.line.series.find((s) => s.key === shareKey) || charts.line.series[0];

    dom.tableTitle.textContent = `Tabel ringkasan data (${meta.periodLabel || "Periode"} ${state.selectedPeriod})`;
    dom.tableDesc.textContent = `Angka terverifikasi untuk setiap ${(meta.entityLabel || "kategori").toLowerCase()} pada ${state.selectedPeriod}.`;
    dom.tableCaption.textContent = dom.tableTitle.textContent;

    const cols = charts.bar.series;
    dom.tableHead.innerHTML = "";
    const headRow = document.createElement("tr");

    const entityTh = document.createElement("th");
    entityTh.scope = "col";
    entityTh.textContent = meta.entityLabel || "Kategori";
    headRow.appendChild(entityTh);

    const totalTh = document.createElement("th");
    totalTh.scope = "col";
    totalTh.className = "num";
    totalTh.textContent = `Total${unitSuffix}`;
    headRow.appendChild(totalTh);

    cols.forEach((c) => {
      const th = document.createElement("th");
      th.scope = "col";
      th.className = "num";
      th.textContent = `${c.label}${unitSuffix}`;
      headRow.appendChild(th);
    });

    const pctTh = document.createElement("th");
    pctTh.scope = "col";
    pctTh.className = "num";
    pctTh.textContent = `Pangsa ${shareSeries.label} (%)`;
    headRow.appendChild(pctTh);
    dom.tableHead.appendChild(headRow);

    const rows = entities
      .map((entity) => {
        const rec = findRecord(entity.id, state.selectedPeriod);
        const total = getTotalValue(rec);
        return { entity, rec, total };
      })
      .sort((a, b) => {
        if (a.entity.isAggregate && !b.entity.isAggregate) return -1;
        if (!a.entity.isAggregate && b.entity.isAggregate) return 1;
        return (b.total ?? -1) - (a.total ?? -1);
      });

    dom.tableBody.innerHTML = "";
    rows.forEach(({ entity, rec, total }) => {
      const tr = document.createElement("tr");
      const isSelected = String(entity.id) === String(state.selectedEntity);
      if (isSelected) {
        tr.className = "is-selected";
      }

      const nameTd = document.createElement("th");
      nameTd.scope = "row";
      nameTd.textContent = entity.label;
      if (isSelected) {
        const marker = document.createElement("span");
        marker.className = "selected-marker";
        marker.textContent = "(Dipilih)";
        nameTd.appendChild(marker);
      }
      tr.appendChild(nameTd);

      const totalTd = document.createElement("td");
      totalTd.className = "num";
      totalTd.textContent = formatNumber(total);
      tr.appendChild(totalTd);

      cols.forEach((c) => {
        const td = document.createElement("td");
        td.className = "num";
        td.textContent = rec ? formatNumber(rec[c.key]) : "-";
        tr.appendChild(td);
      });

      const pctTd = document.createElement("td");
      pctTd.className = "num";
      const shareRaw = rec && typeof rec[shareKey] === "number" ? rec[shareKey] : null;
      pctTd.textContent = shareRaw !== null && total && total > 0 ? formatPercent((shareRaw / total) * 100) : "-";
      tr.appendChild(pctTd);

      dom.tableBody.appendChild(tr);
    });
  }

  function renderAllCharts() {
    renderSummaryRail();
    renderLineChart();
    renderBarChart();
    renderPieChart();
    renderTable();
  }

  function applyDataset(dataset, isCustom) {
    state.dataset = dataset;
    state.isCustomDataset = isCustom;
    populateSelectors();
    renderMetadataChrome();
    setGlobalView("ready");
    renderAllCharts();
    announce(`Dataset ${dataset.meta.title} dimuat untuk ${getEntityLabel(state.selectedEntity)} tahun ${state.selectedPeriod}.`);
  }

  async function loadConfiguredDataset() {
    setGlobalView("loading");
    dom.loadingMessage.textContent = "Membaca konfigurasi data/config.json dan memuat berkas dataset.";
    try {
      let datasetPath = "./data/dataset.json";
      const cfgResp = await fetch("./data/config.json", { cache: "no-store" });
      if (cfgResp.ok) {
        const cfg = await cfgResp.json();
        if (cfg && typeof cfg.datasetPath === "string" && cfg.datasetPath.trim()) {
          datasetPath = cfg.datasetPath.trim();
        }
      }

      const dataResp = await fetch(datasetPath, { cache: "no-store" });
      if (!dataResp.ok) {
        throw new Error(`Server mengembalikan status ${dataResp.status} saat membaca ${datasetPath}.`);
      }
      const data = await dataResp.json();
      const validation = validateDataset(data);
      if (!validation.ok) {
        throw new Error(`Skema dataset tidak valid: ${validation.errors.join(" ")}`);
      }
      state.defaultDataset = data;
      applyDataset(data, false);
    } catch (err) {
      setGlobalView("error", `${err.message} Jalankan melalui server lokal atau unggah dataset langsung lewat tombol di bawah.`);
    }
  }

  function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function escapeCsvCell(value) {
    const str = value === null || value === undefined ? "" : String(value);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function exportActiveCsv() {
    if (!state.dataset) return;
    const { entities, charts, meta } = state.dataset;
    const extraKeys = Array.from(
      new Set([
        ...charts.line.series.map((s) => s.key),
        ...charts.bar.series.map((s) => s.key),
        ...charts.pie.slices.map((s) => s.key),
      ])
    );
    const headers = [meta.entityLabel || "entity", meta.periodLabel || "period", "total", ...extraKeys];
    const lines = [headers.map(escapeCsvCell).join(",")];

    entities.forEach((entity) => {
      const rec = findRecord(entity.id, state.selectedPeriod);
      if (!rec) return;
      const row = [
        entity.label,
        state.selectedPeriod,
        getTotalValue(rec) ?? "",
        ...extraKeys.map((k) => (rec[k] !== null && rec[k] !== undefined ? rec[k] : "")),
      ];
      lines.push(row.map(escapeCsvCell).join(","));
    });

    const slug = (meta.title || "dataset").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    // Prefix UTF-8 BOM so Windows Excel opens accented text cleanly.
    downloadFile(`\uFEFF${lines.join("\r\n")}`, `${slug}-${state.selectedPeriod}.csv`, "text/csv;charset=utf-8;");
    announce(`Data periode ${state.selectedPeriod} diunduh sebagai CSV.`);
  }

  function exportActiveSchemaJson() {
    if (!state.dataset) return;
    const payload = JSON.stringify(state.dataset, null, 2);
    downloadFile(payload, "dataset.json", "application/json;charset=utf-8;");
    announce("Berkas dataset.json siap deploy telah diunduh.");
  }

  // RFC-4180 CSV parser supporting quoted commas and automatic semicolon detection.
  function parseCsvText(rawText) {
    const text = rawText.replace(/^\uFEFF/, "").trim();
    if (!text) return { headers: [], rows: [] };

    const firstLine = text.split(/\r?\n/)[0] || "";
    const commaCount = (firstLine.match(/,/g) || []).length;
    const semiCount = (firstLine.match(/;/g) || []).length;
    const delimiter = semiCount > commaCount ? ";" : ",";

    const rows = [];
    let currentRow = [];
    let currentField = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i += 1) {
      const ch = text[i];
      const next = text[i + 1];

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          currentField += '"';
          i += 1;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          currentField += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === delimiter) {
        currentRow.push(currentField.trim());
        currentField = "";
      } else if (ch === "\r" && next === "\n") {
        currentRow.push(currentField.trim());
        rows.push(currentRow);
        currentRow = [];
        currentField = "";
        i += 1;
      } else if (ch === "\n" || ch === "\r") {
        currentRow.push(currentField.trim());
        rows.push(currentRow);
        currentRow = [];
        currentField = "";
      } else {
        currentField += ch;
      }
    }

    if (currentField.length > 0 || currentRow.length > 0) {
      currentRow.push(currentField.trim());
      rows.push(currentRow);
    }

    const nonEmptyRows = rows.filter((r) => r.some((cell) => cell !== ""));
    if (nonEmptyRows.length < 2) {
      return { headers: [], rows: [] };
    }

    const headers = nonEmptyRows[0].map((h, idx) => h || `kolom_${idx + 1}`);
    const dataRows = nonEmptyRows.slice(1).map((cells) => {
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = cells[idx] !== undefined ? cells[idx] : "";
      });
      return obj;
    });

    return { headers, rows: dataRows };
  }

  function parseNumericCell(raw) {
    if (raw === null || raw === undefined) return null;
    const cleaned = String(raw).trim().replace(/\s+/g, "");
    if (!cleaned) return null;
    // Normalize single-comma decimal format (e.g. 12,5) when no dot is present.
    const normalized = cleaned.includes(",") && !cleaned.includes(".") ? cleaned.replace(",", ".") : cleaned.replace(/,/g, "");
    const num = Number(normalized);
    return Number.isFinite(num) ? Math.round(num * 100) / 100 : null;
  }

  function showSwapAlert(msg) {
    dom.swapError.textContent = msg;
    dom.swapError.hidden = !msg;
  }

  function showSwapStatus(msg) {
    dom.swapStatus.textContent = msg;
    dom.swapStatus.hidden = !msg;
  }

  function populateSelectOptions(selectEl, options, includeNoneLabel = "") {
    selectEl.innerHTML = "";
    if (includeNoneLabel) {
      const noneOpt = document.createElement("option");
      noneOpt.value = "";
      noneOpt.textContent = includeNoneLabel;
      selectEl.appendChild(noneOpt);
    }
    options.forEach((col) => {
      const opt = document.createElement("option");
      opt.value = col;
      opt.textContent = col;
      selectEl.appendChild(opt);
    });
  }

  function handleCsvFileSelected(file) {
    showSwapAlert("");
    showSwapStatus("");
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseCsvText(String(reader.result || ""));
      if (parsed.headers.length < 3 || parsed.rows.length < 1) {
        state.parsedCsv = null;
        dom.csvMappingForm.hidden = true;
        showSwapAlert("CSV harus memiliki header dan minimal 3 kolom (kategori, periode, dan nilai angka) serta minimal 1 baris data.");
        return;
      }

      const numericCols = parsed.headers.filter((col) => {
        let validCount = 0;
        const sample = parsed.rows.slice(0, 30);
        sample.forEach((r) => {
          if (parseNumericCell(r[col]) !== null) validCount += 1;
        });
        return validCount >= Math.max(1, Math.floor(sample.length * 0.5));
      });

      if (numericCols.length < 2) {
        state.parsedCsv = null;
        dom.csvMappingForm.hidden = true;
        showSwapAlert("CSV memerlukan minimal 2 kolom numerik agar grafik Line, Bar, dan Pie dapat dibentuk.");
        return;
      }

      state.parsedCsv = { filename: file.name, headers: parsed.headers, rows: parsed.rows, numericCols };

      const baseTitle = file.name.replace(/\.csv$/i, "").replace(/[_-]+/g, " ");
      dom.mapTitle.value = baseTitle.charAt(0).toUpperCase() + baseTitle.slice(1);
      dom.mapUnit.value = "Unit";
      dom.mapSource.value = `Unggahan CSV (${file.name})`;

      populateSelectOptions(dom.mapEntityCol, parsed.headers);
      populateSelectOptions(dom.mapPeriodCol, parsed.headers);
      populateSelectOptions(dom.mapLine1, numericCols);
      populateSelectOptions(dom.mapLine2, numericCols, "Tidak ada seri pembanding");

      const textCols = parsed.headers.filter((c) => !numericCols.includes(c));
      const guessPeriod = parsed.headers.find((c) => /year|tahun|period|bulan|month|date|tanggal/i.test(c)) || parsed.headers[1];
      const guessEntity = textCols.find((c) => c !== guessPeriod) || parsed.headers[0];

      dom.mapEntityCol.value = guessEntity;
      dom.mapPeriodCol.value = guessPeriod;

      const metricCandidates = numericCols.filter((c) => c !== guessPeriod);
      const line1Default = metricCandidates[0] || numericCols[0];
      const line2Default = metricCandidates[1] || "";
      dom.mapLine1.value = line1Default;
      dom.mapLine2.value = line2Default;

      dom.mapPieColumns.innerHTML = "";
      const pieCandidates = metricCandidates.length >= 2 ? metricCandidates : numericCols;
      pieCandidates.slice(0, 8).forEach((col, idx) => {
        const label = document.createElement("label");
        label.className = "checkbox-item";
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.name = "pieCols";
        cb.value = col;
        cb.checked = idx < Math.min(6, pieCandidates.length);
        const span = document.createElement("span");
        span.textContent = col;
        label.append(cb, span);
        dom.mapPieColumns.appendChild(label);
      });

      dom.csvMappingForm.hidden = false;
      showSwapStatus(`CSV terbaca: ${parsed.rows.length} baris dan ${parsed.headers.length} kolom. Periksa pemetaan lalu terapkan.`);
    };
    reader.onerror = () => {
      showSwapAlert("Gagal membaca berkas CSV dari perangkat.");
    };
    reader.readAsText(file, "UTF-8");
  }

  function buildDatasetFromCsvForm(event) {
    event.preventDefault();
    showSwapAlert("");
    if (!state.parsedCsv) {
      showSwapAlert("Pilih berkas CSV terlebih dahulu.");
      return;
    }

    const title = dom.mapTitle.value.trim();
    const unit = dom.mapUnit.value.trim();
    const sourceName = dom.mapSource.value.trim() || `CSV (${state.parsedCsv.filename})`;
    const entityCol = dom.mapEntityCol.value;
    const periodCol = dom.mapPeriodCol.value;
    const line1 = dom.mapLine1.value;
    const line2 = dom.mapLine2.value;
    const pieCols = [...dom.mapPieColumns.querySelectorAll('input[name="pieCols"]:checked')].map((el) => el.value);

    if (!title || !unit) {
      showSwapAlert("Judul dashboard dan satuan nilai wajib diisi.");
      return;
    }
    if (entityCol === periodCol) {
      showSwapAlert("Kolom kategori/entitas dan kolom periode tidak boleh sama.");
      return;
    }
    if (pieCols.length < 2) {
      showSwapAlert("Pilih minimal 2 kolom komposisi untuk Pie Chart.");
      return;
    }

    const lineCols = [line1, ...(line2 && line2 !== line1 ? [line2] : [])];
    const barCols = lineCols.slice(0, 2);
    const numCols = Array.from(new Set([...lineCols, ...pieCols]));

    const entityMap = new Map();
    const periodSet = new Set();
    const grouped = new Map();

    state.parsedCsv.rows.forEach((row) => {
      const entityRaw = (row[entityCol] || "").trim();
      const periodRaw = (row[periodCol] || "").trim();
      if (!entityRaw || !periodRaw) return;
      const periodVal = /^\d+$/.test(periodRaw) ? Number(periodRaw) : periodRaw;
      entityMap.set(entityRaw, entityRaw);
      periodSet.add(periodVal);

      // Sum duplicate entity+period rows so transactional CSVs aggregate cleanly.
      const compositeKey = `${entityRaw}|||${periodVal}`;
      if (!grouped.has(compositeKey)) {
        const init = { entity: entityRaw, period: periodVal };
        numCols.forEach((c) => {
          init[c] = 0;
        });
        grouped.set(compositeKey, init);
      }
      const target = grouped.get(compositeKey);
      numCols.forEach((c) => {
        const num = parseNumericCell(row[c]);
        if (num !== null) {
          target[c] = Math.round((target[c] + num) * 100) / 100;
        }
      });
    });

    const records = [...grouped.values()].map((rec) => {
      const pieTotal = pieCols.reduce((sum, c) => sum + (rec[c] > 0 ? rec[c] : 0), 0);
      rec.total = Math.round(pieTotal * 100) / 100;
      return rec;
    });

    const periods = [...periodSet];
    if (periods.every((p) => typeof p === "number")) {
      periods.sort((a, b) => a - b);
    } else {
      periods.sort((a, b) => String(a).localeCompare(String(b)));
    }

    const entities = [...entityMap.keys()].map((id) => ({ id, label: id, isAggregate: false }));
    const customDataset = {
      schemaVersion: "1.0",
      meta: {
        title,
        subtitle: `Visualisasi dataset ${title} (${periods[0]}-${periods[periods.length - 1]})`,
        sourceName,
        sourceUrl: "",
        extractedDate: new Date().toISOString().slice(0, 10),
        unit,
        unitNote: `Satuan nilai: ${unit}`,
        entityLabel: entityCol,
        periodLabel: periodCol,
        defaultEntity: entities[0].id,
        defaultPeriod: periods[periods.length - 1],
        totalKey: "total",
        primaryShareKey: lineCols[0],
        primaryShareLabel: `Pangsa ${lineCols[0]}`,
        dominantLabel: "Komponen Dominan",
      },
      charts: {
        line: {
          titleTemplate: `Bagaimana tren nilai pada {entity} ({startPeriod}-{endPeriod})?`,
          description: `Perubahan nilai menurut ${periodCol} dalam satuan ${unit}.`,
          xAxisLabel: periodCol,
          yAxisLabel: `Nilai (${unit})`,
          series: lineCols.map((col, idx) => ({
            key: col,
            label: col,
            colorToken: SERIES_TOKENS[idx % SERIES_TOKENS.length],
          })),
        },
        bar: {
          titleTemplate: `Bagaimana perbandingan antar ${entityCol} pada {period}?`,
          description: `Perbandingan kategori teratas pada ${periodCol} terpilih.`,
          xAxisLabel: `Nilai (${unit})`,
          yAxisLabel: entityCol,
          compareEntities: entities.slice(0, 10).map((e) => e.id),
          series: barCols.map((col, idx) => ({
            key: col,
            label: col,
            colorToken: SERIES_TOKENS[idx % SERIES_TOKENS.length],
          })),
        },
        pie: {
          titleTemplate: `Bagaimana komposisi komponen di {entity} pada {period}?`,
          description: "Proporsi masing-masing komponen terhadap total nilai periode terpilih.",
          slices: pieCols.map((col, idx) => ({
            key: col,
            label: col,
            colorToken: PIE_TOKENS[idx % PIE_TOKENS.length],
          })),
        },
      },
      entities,
      periods,
      records,
    };

    const validation = validateDataset(customDataset);
    if (!validation.ok) {
      showSwapAlert(validation.errors.join(" "));
      return;
    }

    applyDataset(customDataset, true);
    closeSwapDialog();
  }

  function handleJsonFileSelected(file) {
    showSwapAlert("");
    showSwapStatus("");
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        const validation = validateDataset(parsed);
        if (!validation.ok) {
          showSwapAlert(`Format JSON tidak sesuai skema: ${validation.errors.join(" ")}`);
          return;
        }
        applyDataset(parsed, true);
        closeSwapDialog();
      } catch (err) {
        showSwapAlert(`Berkas JSON tidak dapat diurai: ${err.message}`);
      }
    };
    reader.onerror = () => {
      showSwapAlert("Gagal membaca berkas JSON dari perangkat.");
    };
    reader.readAsText(file, "UTF-8");
  }

  function switchDialogTab(targetTab) {
    const isCsv = targetTab === "csv";
    dom.tabCsv.setAttribute("aria-selected", String(isCsv));
    dom.tabCsv.tabIndex = isCsv ? 0 : -1;
    dom.tabJson.setAttribute("aria-selected", String(!isCsv));
    dom.tabJson.tabIndex = isCsv ? -1 : 0;
    dom.panelCsv.hidden = !isCsv;
    dom.panelJson.hidden = isCsv;
    showSwapAlert("");
  }

  function openSwapDialog(triggerEl) {
    state.dialogReturnFocus = triggerEl || document.activeElement;
    showSwapAlert("");
    showSwapStatus("");
    dom.downloadDatasetJsonBtn.disabled = !state.dataset;
    dom.resetDatasetBtn.hidden = !state.isCustomDataset || !state.defaultDataset;
    if (typeof dom.swapDialog.showModal === "function") {
      dom.swapDialog.showModal();
    } else {
      dom.swapDialog.setAttribute("open", "");
    }
  }

  function closeSwapDialog() {
    if (dom.swapDialog.open) {
      dom.swapDialog.close();
    }
    if (state.dialogReturnFocus && typeof state.dialogReturnFocus.focus === "function") {
      state.dialogReturnFocus.focus();
    }
  }

  function resetToDefaultDataset() {
    if (!state.defaultDataset) {
      loadConfiguredDataset();
      closeSwapDialog();
      return;
    }
    applyDataset(state.defaultDataset, false);
    closeSwapDialog();
  }

  function bindEvents() {
    dom.navToggleBtn.addEventListener("click", () => {
      const open = dom.sectionNav.classList.toggle("is-open");
      dom.navToggleBtn.setAttribute("aria-expanded", String(open));
    });

    dom.sectionNav.addEventListener("click", (e) => {
      if (e.target.tagName === "A" && dom.sectionNav.classList.contains("is-open")) {
        dom.sectionNav.classList.remove("is-open");
        dom.navToggleBtn.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && dom.sectionNav.classList.contains("is-open")) {
        dom.sectionNav.classList.remove("is-open");
        dom.navToggleBtn.setAttribute("aria-expanded", "false");
        dom.navToggleBtn.focus();
      }
    });

    dom.entitySelect.addEventListener("change", () => {
      state.selectedEntity = dom.entitySelect.value;
      renderAllCharts();
      announce(`Tampilan diperbarui ke ${getEntityLabel(state.selectedEntity)}.`);
    });

    dom.periodSelect.addEventListener("change", () => {
      state.selectedPeriod = dom.periodSelect.value;
      renderAllCharts();
      announce(`Periode diperbarui ke ${state.selectedPeriod}.`);
    });

    dom.themeToggleBtn.addEventListener("click", () => {
      const next = state.theme === "light" ? "dark" : "light";
      applyTheme(next, true);
      announce(next === "dark" ? "Tema gelap diaktifkan." : "Tema terang diaktifkan.");
    });

    dom.exportCsvBtn.addEventListener("click", exportActiveCsv);
    dom.retryLoadBtn.addEventListener("click", loadConfiguredDataset);

    dom.openSwapBtn.addEventListener("click", () => openSwapDialog(dom.openSwapBtn));
    dom.errorOpenSwapBtn.addEventListener("click", () => openSwapDialog(dom.errorOpenSwapBtn));
    dom.closeSwapBtn.addEventListener("click", closeSwapDialog);

    dom.swapDialog.addEventListener("click", (e) => {
      if (e.target === dom.swapDialog) {
        closeSwapDialog();
      }
    });

    dom.swapDialog.addEventListener("close", () => {
      if (state.dialogReturnFocus && typeof state.dialogReturnFocus.focus === "function") {
        state.dialogReturnFocus.focus();
      }
    });

    dom.tabCsv.addEventListener("click", () => switchDialogTab("csv"));
    dom.tabJson.addEventListener("click", () => switchDialogTab("json"));

    [dom.tabCsv, dom.tabJson].forEach((tab) => {
      tab.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          const next = tab === dom.tabCsv ? "json" : "csv";
          switchDialogTab(next);
          (next === "csv" ? dom.tabCsv : dom.tabJson).focus();
        }
      });
    });

    dom.csvFileInput.addEventListener("change", (e) => handleCsvFileSelected(e.target.files[0]));
    dom.csvMappingForm.addEventListener("submit", buildDatasetFromCsvForm);
    dom.jsonFileInput.addEventListener("change", (e) => handleJsonFileSelected(e.target.files[0]));

    dom.downloadDatasetJsonBtn.addEventListener("click", exportActiveSchemaJson);
    dom.railDownloadJsonBtn.addEventListener("click", exportActiveSchemaJson);
    dom.resetDatasetBtn.addEventListener("click", resetToDefaultDataset);
    dom.railResetBtn.addEventListener("click", resetToDefaultDataset);

    dom.lineEmptyAction.addEventListener("click", () => {
      const def = state.dataset.meta.defaultEntity || state.dataset.entities[0].id;
      state.selectedEntity = String(def);
      dom.entitySelect.value = state.selectedEntity;
      renderAllCharts();
    });

    dom.barEmptyAction.addEventListener("click", () => {
      const compareIds = getComparisonEntities();
      const validPeriod = [...state.dataset.periods]
        .reverse()
        .find((p) => compareIds.some((id) => getTotalValue(findRecord(id, p)) > 0));
      if (validPeriod !== undefined) {
        state.selectedPeriod = String(validPeriod);
        dom.periodSelect.value = state.selectedPeriod;
        renderAllCharts();
      }
    });

    dom.pieEmptyAction.addEventListener("click", () => {
      const slices = state.dataset.charts.pie.slices;
      const validPeriod = findBestPeriodForEntity(state.selectedEntity, (rec) =>
        slices.some((s) => typeof rec[s.key] === "number" && rec[s.key] > 0)
      );
      if (validPeriod) {
        state.selectedPeriod = validPeriod;
        dom.periodSelect.value = validPeriod;
        renderAllCharts();
      }
    });
  }

  initTheme();
  bindEvents();
  loadConfiguredDataset();
})();

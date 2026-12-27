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

  const PIE_TOKENS = ["cat-1", "cat-2", "cat-3", "cat-4", "cat-5", "cat-6", "cat-7", "cat-8"];
  const THEME_STORAGE_KEY = "dashboard-theme-pref";
  const NUM_FMT = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });
  const PCT_FMT = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  const state = {
    theme: "dark",
    dataset: null,
    selectedEntity: "",
    selectedPeriod: "",
    charts: { line: null, bar: null, pie: null },
  };

  const dom = {
    navToggleBtn: document.getElementById("nav-toggle-btn"),
    sectionNav: document.getElementById("section-nav"),
    dashboardTitle: document.getElementById("dashboard-title"),
    dashboardSubtitle: document.getElementById("dashboard-subtitle"),
    entityLabel: document.getElementById("entity-select-label"),
    periodLabel: document.getElementById("period-select-label"),
    entitySelect: document.getElementById("entity-select"),
    periodSelect: document.getElementById("period-select"),
    themeToggleBtn: document.getElementById("theme-toggle-btn"),
    statusAnnouncer: document.getElementById("status-announcer"),
    stateLoading: document.getElementById("state-loading"),
    loadingMessage: document.getElementById("loading-message"),
    stateError: document.getElementById("state-error"),
    errorMessage: document.getElementById("error-message"),
    retryLoadBtn: document.getElementById("retry-load-btn"),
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
  };

  function announce(message) {
    dom.statusAnnouncer.textContent = "";
    requestAnimationFrame(() => {
      dom.statusAnnouncer.textContent = message;
    });
  }

  function getPalette() {
    return PALETTES[state.theme] || PALETTES.dark;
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
    if (mode === "error" && errorText) {
      dom.errorMessage.textContent = errorText;
    }
  }

  function applyTheme(theme, shouldRender = true, persist = false) {
    const isDark = theme !== "light";
    state.theme = isDark ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", state.theme);
    dom.themeToggleBtn.setAttribute("aria-checked", String(isDark));
    dom.themeToggleBtn.setAttribute(
      "aria-label",
      isDark
        ? "Mode gelap aktif, klik untuk beralih ke mode terang"
        : "Mode terang aktif, klik untuk beralih ke mode gelap"
    );
    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, state.theme);
      } catch (_) {
        // Ignore storage failures in restricted browser privacy modes.
      }
    }
    if (shouldRender && state.dataset) {
      renderAllCharts();
    }
  }

  function initTheme() {
    let saved = "dark";
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === "dark" || stored === "light") {
        saved = stored;
      }
    } catch (_) {
      saved = "dark";
    }
    applyTheme(saved, false, false);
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

  function applyDataset(dataset) {
    state.dataset = dataset;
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
      applyDataset(data);
    } catch (err) {
      setGlobalView("error", `${err.message} Jalankan melalui server lokal atau muat ulang halaman.`);
    }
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
      const next = state.theme === "dark" ? "light" : "dark";
      applyTheme(next, true, true);
      announce(next === "dark" ? "Tema gelap diaktifkan." : "Tema terang diaktifkan.");
    });

    dom.retryLoadBtn.addEventListener("click", loadConfiguredDataset);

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

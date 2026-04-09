(function () {
  const config = window.PowerSavingConfig || {
    currency: 'USD',
    exchangeRateVndPerUsd: 24500,
    locale: 'en-US'
  };

  const data = {
    summary: {
      deployedCells: 18420,
      deployedSites: 4925,
      blacklistedCells: 613,
      blacklistRatio: 3.33
    },
    topSavingsProvinces: [
      { name: 'Ha Noi', value: 12450 },
      { name: 'Hai Phong', value: 11980 },
      { name: 'Da Nang', value: 10340 },
      { name: 'Nghe An', value: 9640 },
      { name: 'Quang Ninh', value: 9175 }
    ],
    savingsByMode: [
      { month: 'Jan', mimo: 18400, cell: 15200 },
      { month: 'Feb', mimo: 19320, cell: 15890 },
      { month: 'Mar', mimo: 20560, cell: 16780 },
      { month: 'Apr', mimo: 21410, cell: 17430 },
      { month: 'May', mimo: 22380, cell: 18110 },
      { month: 'Jun', mimo: 23190, cell: 18860 },
      { month: 'Jul', mimo: 24250, cell: 19490 },
      { month: 'Aug', mimo: 25110, cell: 20240 },
      { month: 'Sep', mimo: 26280, cell: 21140 },
      { month: 'Oct', mimo: 27120, cell: 21870 },
      { month: 'Nov', mimo: 27990, cell: 22610 },
      { month: 'Dec', mimo: 29140, cell: 23850 }
    ],
    impactByTypeToday: [
      { label: 'MIMO Sleep On', value: 186 },
      { label: 'Cell Sleep On', value: 149 },
      { label: 'MIMO Sleep Off', value: 98 },
      { label: 'Cell Sleep Off', value: 84 },
      { label: 'Skipped Impact', value: 32 },
      { label: 'Failed Impact', value: 14 }
    ],
    monthlyImpacts: {
      energySaving: 6845,
      rollbackAutowake: 1530,
      energySavingDelta: 16.8,
      rollbackDelta: 5.4
    },
    regionSaving: {
      modes: ['MIMO Sleep', 'Cell Sleep'],
      values: {
        'Region 1': [39120, 32400],
        'Region 2': [35240, 28830],
        'Region 3': [31890, 26410]
      }
    },
    ossErrorRate: [
      { name: 'ENODEB_RUN_SSH_ENMHL08', value: 1.8 },
      { name: 'ENODEB_RUN_SSH_ENMPD02', value: 2.4 },
      { name: 'ENODEB_RUN_SSH_ENMHL07', value: 1.2 },
      { name: 'ENODEB_RUN_SSH_ENMPD01', value: 3.1 },
      { name: 'ENMHK01', value: 0.9 }
    ],
    badCellRatioByRegion: {
      regions: ['Region 1', 'Region 2', 'Region 3'],
      cqi: [4.2, 3.8, 4.9],
      throughput: [3.6, 4.1, 4.4]
    }
  };

  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));

  function formatCurrency(value) {
    if (config.currency === 'VND') {
      return new Intl.NumberFormat(config.locale, {
        maximumFractionDigits: 0
      }).format(Math.round(value * config.exchangeRateVndPerUsd)) + ' VND';
    }

    return new Intl.NumberFormat(config.locale, {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(value);
  }

  function formatCompactCurrency(value) {
    const display = config.currency === 'VND'
      ? value * config.exchangeRateVndPerUsd
      : value;

    const options = {
      notation: 'compact',
      maximumFractionDigits: 1
    };

    if (config.currency === 'VND') {
      return new Intl.NumberFormat(config.locale, options).format(display) + ' VND';
    }

    return new Intl.NumberFormat(config.locale, {
      ...options,
      style: 'currency',
      currency: 'USD'
    }).format(display);
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function renderSummary() {
    setText('deployedCells', new Intl.NumberFormat(config.locale).format(data.summary.deployedCells));
    setText('deployedSites', new Intl.NumberFormat(config.locale).format(data.summary.deployedSites));
    setText('blacklistedCells', new Intl.NumberFormat(config.locale).format(data.summary.blacklistedCells));
    setText('blacklistRatio', `${data.summary.blacklistRatio.toFixed(2)}%`);

    const todayTotal = data.impactByTypeToday.reduce((sum, item) => sum + item.value, 0);
    const yearTotalSavings = data.savingsByMode.reduce((sum, item) => sum + item.mimo + item.cell, 0);
    setText('todayImpactTotal', new Intl.NumberFormat(config.locale).format(todayTotal));
    setText('yearSavingsHeadline', formatCompactCurrency(yearTotalSavings));
    setText('monthSavingValue', formatCompactCurrency(data.monthlyImpacts.energySaving));
    setText('monthRollbackValue', new Intl.NumberFormat(config.locale).format(data.monthlyImpacts.rollbackAutowake));
  }

  function renderTop5() {
    const container = $('#topSavingsList');
    if (!container) return;

    container.innerHTML = data.topSavingsProvinces.map((item, index) => `
      <li class="ps-top5-item">
        <div class="d-flex align-items-center gap-3">
          <span class="ps-top5-rank">${index + 1}</span>
          <div>
            <div class="fw-semibold">${item.name}</div>
            <div class="text-body-secondary small">Energy saving hotspot</div>
          </div>
        </div>
        <div class="fw-semibold">(${formatCompactCurrency(item.value)})</div>
      </li>
    `).join('');
  }

  function renderImpactByType() {
    const container = $('#impactTypeList');
    if (!container) return;
    const maxVal = Math.max(...data.impactByTypeToday.map(item => item.value));
    container.innerHTML = data.impactByTypeToday.map(item => {
      const pct = (item.value / maxVal) * 100;
      return `
        <div class="ps-progress-row">
          <div>
            <div class="fw-medium mb-2">${item.label}</div>
            <div class="progress" role="progressbar" aria-valuenow="${item.value}" aria-valuemin="0" aria-valuemax="${maxVal}" style="height: 8px;">
              <div class="progress-bar" style="width:${pct}%"></div>
            </div>
          </div>
          <div class="fw-semibold">${new Intl.NumberFormat(config.locale).format(item.value)}</div>
        </div>
      `;
    }).join('');
  }

  function buildRegionTable() {
    const tbody = $('#regionSavingTableBody');
    if (!tbody) return;

    const modes = data.regionSaving.modes;
    const rows = modes.map((mode, idx) => {
      const r1 = data.regionSaving.values['Region 1'][idx];
      const r2 = data.regionSaving.values['Region 2'][idx];
      const r3 = data.regionSaving.values['Region 3'][idx];
      return {
        mode,
        r1,
        r2,
        r3,
        total: r1 + r2 + r3
      };
    });

    const totalRow = rows.reduce((acc, row) => {
      acc.r1 += row.r1;
      acc.r2 += row.r2;
      acc.r3 += row.r3;
      acc.total += row.total;
      return acc;
    }, { r1: 0, r2: 0, r3: 0, total: 0 });

    tbody.innerHTML = rows.map(row => `
      <tr>
        <td class="fw-semibold">${row.mode}</td>
        <td>${formatCompactCurrency(row.r1)}</td>
        <td>${formatCompactCurrency(row.r2)}</td>
        <td>${formatCompactCurrency(row.r3)}</td>
        <td>${formatCompactCurrency(row.total)}</td>
      </tr>
    `).join('') + `
      <tr class="fw-bold table-light">
        <td>Total</td>
        <td>${formatCompactCurrency(totalRow.r1)}</td>
        <td>${formatCompactCurrency(totalRow.r2)}</td>
        <td>${formatCompactCurrency(totalRow.r3)}</td>
        <td>${formatCompactCurrency(totalRow.total)}</td>
      </tr>
    `;
  }

  function getChartThemeColors() {
    const styles = getComputedStyle(document.documentElement);
    return {
      text: styles.getPropertyValue('--bs-body-color').trim() || '#31374a',
      border: styles.getPropertyValue('--bs-border-color').trim() || '#d8e2ef',
      primary: styles.getPropertyValue('--bs-primary').trim() || '#0d6efd',
      success: styles.getPropertyValue('--bs-success').trim() || '#198754',
      info: styles.getPropertyValue('--bs-info').trim() || '#0dcaf0',
      secondary: styles.getPropertyValue('--bs-secondary-color').trim() || '#6c757d'
    };
  }

  function baseChartOption() {
    const colors = getChartThemeColors();
    return {
      textStyle: { color: colors.text },
      grid: { left: 30, right: 20, top: 40, bottom: 30, containLabel: true },
      tooltip: { trigger: 'axis' },
      xAxis: {
        axisLine: { lineStyle: { color: colors.border } },
        axisLabel: { color: colors.secondary },
        splitLine: { show: false }
      },
      yAxis: {
        axisLine: { show: false },
        axisLabel: { color: colors.secondary },
        splitLine: { lineStyle: { color: colors.border, type: 'dashed' } }
      }
    };
  }

  function renderCharts() {
    const charts = [];
    const colors = getChartThemeColors();

    const savingsByModeEl = document.getElementById('savingsByModeChart');
    if (savingsByModeEl && window.echarts) {
      const chart = echarts.init(savingsByModeEl);
      const months = data.savingsByMode.map(item => item.month);
      const mimo = data.savingsByMode.map(item => item.mimo);
      const cell = data.savingsByMode.map(item => item.cell);
      const total = data.savingsByMode.map(item => item.mimo + item.cell);
      chart.setOption({
        ...baseChartOption(),
        color: [colors.primary, colors.info, '#3cb371'],
        legend: { top: 0, textStyle: { color: colors.text } },
        tooltip: {
          trigger: 'axis',
          valueFormatter: value => formatCurrency(value)
        },
        xAxis: { ...baseChartOption().xAxis, type: 'category', data: months },
        yAxis: {
          ...baseChartOption().yAxis,
          type: 'value',
          axisLabel: { color: colors.secondary, formatter: value => formatCompactCurrency(value) }
        },
        series: [
          { name: 'MIMO Sleep', type: 'line', smooth: true, data: mimo },
          { name: 'Cell Sleep', type: 'line', smooth: true, data: cell },
          { name: 'Total Saving', type: 'line', smooth: true, data: total, lineStyle: { width: 3 } }
        ]
      });
      charts.push(chart);
    }

    const contactsCreatedEl = document.getElementById('contactsCreatedChart');
    if (contactsCreatedEl && window.echarts) {
      const chart = echarts.init(contactsCreatedEl);
      chart.setOption({
        ...baseChartOption(),
        color: [colors.primary, colors.info],
        legend: { top: 0, textStyle: { color: colors.text } },
        tooltip: {
          trigger: 'axis',
          valueFormatter: value => formatCurrency(value)
        },
        xAxis: { ...baseChartOption().xAxis, type: 'category', data: data.savingsByMode.map(item => item.month) },
        yAxis: {
          ...baseChartOption().yAxis,
          type: 'value',
          axisLabel: { color: colors.secondary, formatter: value => formatCompactCurrency(value) }
        },
        series: [
          { name: 'MIMO Sleep', type: 'bar', barMaxWidth: 22, data: data.savingsByMode.map(item => item.mimo) },
          { name: 'Cell Sleep', type: 'bar', barMaxWidth: 22, data: data.savingsByMode.map(item => item.cell) }
        ]
      });
      charts.push(chart);
    }

    const regionSavingEl = document.getElementById('regionSavingChart');
    if (regionSavingEl && window.echarts) {
      const chart = echarts.init(regionSavingEl);
      chart.setOption({
        ...baseChartOption(),
        color: [colors.primary, colors.info],
        legend: { top: 0, textStyle: { color: colors.text } },
        tooltip: {
          trigger: 'axis',
          valueFormatter: value => formatCurrency(value)
        },
        xAxis: { ...baseChartOption().xAxis, type: 'category', data: ['Region 1', 'Region 2', 'Region 3'] },
        yAxis: {
          ...baseChartOption().yAxis,
          type: 'value',
          axisLabel: { color: colors.secondary, formatter: value => formatCompactCurrency(value) }
        },
        series: [
          {
            name: 'MIMO Sleep',
            type: 'bar',
            stack: 'saving',
            data: [
              data.regionSaving.values['Region 1'][0],
              data.regionSaving.values['Region 2'][0],
              data.regionSaving.values['Region 3'][0]
            ]
          },
          {
            name: 'Cell Sleep',
            type: 'bar',
            stack: 'saving',
            data: [
              data.regionSaving.values['Region 1'][1],
              data.regionSaving.values['Region 2'][1],
              data.regionSaving.values['Region 3'][1]
            ]
          }
        ]
      });
      charts.push(chart);
    }

    const ossErrorEl = document.getElementById('ossErrorChart');
    if (ossErrorEl && window.echarts) {
      const chart = echarts.init(ossErrorEl);
      chart.setOption({
        ...baseChartOption(),
        color: [colors.primary],
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          valueFormatter: value => `${value}%`
        },
        grid: { left: 170, right: 20, top: 20, bottom: 20, containLabel: true },
        xAxis: {
          type: 'value',
          axisLabel: { color: colors.secondary, formatter: value => `${value}%` },
          splitLine: { lineStyle: { color: colors.border, type: 'dashed' } }
        },
        yAxis: {
          type: 'category',
          data: data.ossErrorRate.map(item => item.name),
          axisLabel: { color: colors.secondary }
        },
        series: [
          {
            name: 'OSS Error Rate',
            type: 'bar',
            barMaxWidth: 18,
            data: data.ossErrorRate.map(item => item.value)
          }
        ]
      });
      charts.push(chart);
    }

    const badCellEl = document.getElementById('badCellRatioChart');
    if (badCellEl && window.echarts) {
      const chart = echarts.init(badCellEl);
      chart.setOption({
        ...baseChartOption(),
        color: [colors.primary, colors.info],
        legend: { top: 0, textStyle: { color: colors.text } },
        tooltip: {
          trigger: 'axis',
          valueFormatter: value => `${value}%`
        },
        xAxis: { ...baseChartOption().xAxis, type: 'category', data: data.badCellRatioByRegion.regions },
        yAxis: {
          ...baseChartOption().yAxis,
          type: 'value',
          axisLabel: { color: colors.secondary, formatter: value => `${value}%` }
        },
        series: [
          { name: 'Bad CQI Cells', type: 'bar', barMaxWidth: 22, data: data.badCellRatioByRegion.cqi },
          { name: 'Bad Throughput Cells', type: 'bar', barMaxWidth: 22, data: data.badCellRatioByRegion.throughput }
        ]
      });
      charts.push(chart);
    }

    window.addEventListener('resize', () => charts.forEach(chart => chart.resize()));
    document.addEventListener('powersaving-theme-changed', () => charts.forEach(chart => chart.dispose()));
    return charts;
  }

  function bindThemeToggle() {
    const btn = document.getElementById('themeToggle');
    const current = localStorage.getItem('ps-theme') || 'light';
    document.documentElement.setAttribute('data-bs-theme', current);
    if (btn) btn.innerHTML = current === 'dark' ? 'Light mode' : 'Dark mode';

    if (!btn) return;
    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-bs-theme', next);
      localStorage.setItem('ps-theme', next);
      btn.innerHTML = next === 'dark' ? 'Light mode' : 'Dark mode';
      document.dispatchEvent(new CustomEvent('powersaving-theme-changed'));
      setTimeout(renderAllCharts, 50);
    });
  }

  function renderAllCharts() {
    renderCharts();
  }

  function initIcons() {
    if (window.feather) window.feather.replace();
  }

  function init() {
    bindThemeToggle();
    renderSummary();
    renderTop5();
    renderImpactByType();
    buildRegionTable();
    renderAllCharts();
    initIcons();
  }

  document.addEventListener('DOMContentLoaded', init);
})();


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
      { label: 'MIMO Sleep On', value: 186, colorClass: 'text-primary' },
      { label: 'Cell Sleep On', value: 149, colorClass: 'text-success' },
      { label: 'MIMO Sleep Off', value: 98, colorClass: 'text-info-light' },
      { label: 'Cell Sleep Off', value: 84, colorClass: 'text-info' },
      { label: 'Skipped Impact', value: 32, colorClass: 'text-danger-lighter' },
      { label: 'Failed Impact', value: 14, colorClass: 'text-warning-light' }
    ],
    monthlyImpacts: {
      energySavingActions: 6845,
      rollbackAutowake: 1530,
      savingDeltaPct: 16.8,
      rollbackDeltaPct: 5.4,
      energySavingTrend: [420, 455, 480, 510, 535, 560, 590, 615, 640, 670, 690, 720],
      rollbackTrend: [88, 92, 97, 101, 109, 114, 121, 126, 132, 141, 148, 161]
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

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function nfmt(value) {
    return new Intl.NumberFormat(config.locale).format(value);
  }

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

    const options = { notation: 'compact', maximumFractionDigits: 1 };

    if (config.currency === 'VND') {
      return new Intl.NumberFormat(config.locale, options).format(display) + ' VND';
    }

    return new Intl.NumberFormat(config.locale, {
      ...options,
      style: 'currency',
      currency: 'USD'
    }).format(display);
  }

  function getThemeColors() {
    const styles = getComputedStyle(document.documentElement);
    return {
      text: styles.getPropertyValue('--bs-body-color').trim() || '#31374a',
      border: styles.getPropertyValue('--bs-border-color').trim() || '#d8e2ef',
      primary: styles.getPropertyValue('--bs-primary').trim() || '#2c7be5',
      primaryLight: styles.getPropertyValue('--bs-primary-light').trim() || '#90caf9',
      success: styles.getPropertyValue('--bs-success').trim() || '#00d27a',
      info: styles.getPropertyValue('--bs-info').trim() || '#27bcfd',
      infoLight: styles.getPropertyValue('--bs-info-light').trim() || '#8dd7ff',
      warning: styles.getPropertyValue('--bs-warning').trim() || '#f5803e',
      danger: styles.getPropertyValue('--bs-danger').trim() || '#e63757',
      secondary: styles.getPropertyValue('--bs-secondary-color').trim() || '#6e7891'
    };
  }

  function baseOption() {
    const c = getThemeColors();
    return {
      textStyle: { color: c.text, fontFamily: 'Nunito Sans, sans-serif' },
      grid: { left: 30, right: 20, top: 40, bottom: 30, containLabel: true },
      tooltip: { trigger: 'axis' },
      xAxis: {
        axisLine: { lineStyle: { color: c.border } },
        axisLabel: { color: c.secondary },
        splitLine: { show: false }
      },
      yAxis: {
        axisLine: { show: false },
        axisLabel: { color: c.secondary },
        splitLine: { lineStyle: { color: c.border, type: 'dashed' } }
      }
    };
  }

  function disposeAndInitChart(el) {
    if (!el || !window.echarts) return null;
    const old = echarts.getInstanceByDom(el);
    if (old) old.dispose();
    return echarts.init(el);
  }

  function replaceSidebarMenu() {
    const nav = document.getElementById('navbarVerticalNav');
    if (!nav) return;
    nav.innerHTML = `
      <li class="nav-item">
        <p class="navbar-vertical-label">PowerSaving</p>
        <hr class="navbar-vertical-line" />
        <div class="nav-item-wrapper">
          <a class="nav-link active label-1" href="./crm-powersaving.html">
            <div class="d-flex align-items-center">
              <span class="nav-link-icon"><span data-feather="pie-chart"></span></span>
              <span class="nav-link-text-wrapper"><span class="nav-link-text">Dashboard</span></span>
            </div>
          </a>
        </div>
        <div class="nav-item-wrapper">
          <a class="nav-link label-1" href="./network-policy-setting.html">
            <div class="d-flex align-items-center">
              <span class="nav-link-icon"><span data-feather="sliders"></span></span>
              <span class="nav-link-text-wrapper"><span class="nav-link-text">Network Policy Setting</span></span>
            </div>
          </a>
        </div>
        <div class="nav-item-wrapper">
          <a class="nav-link label-1" href="./impact-progress.html">
            <div class="d-flex align-items-center">
              <span class="nav-link-icon"><span data-feather="activity"></span></span>
              <span class="nav-link-text-wrapper"><span class="nav-link-text">Impact Progress</span></span>
            </div>
          </a>
        </div>
        <div class="nav-item-wrapper">
          <a class="nav-link label-1" href="./systemlogs.html">
            <div class="d-flex align-items-center">
              <span class="nav-link-icon"><span data-feather="file-text"></span></span>
              <span class="nav-link-text-wrapper"><span class="nav-link-text">System Logs</span></span>
            </div>
          </a>
        </div>
      </li>
    `;
  }

  function replacePageHeading() {
    document.title = 'PowerSaving Dashboard';
    const h2 = $('.content h2');
    const h5 = $('.content h5');
    if (h2) h2.textContent = 'PowerSaving Dashboard';
    if (h5) h5.textContent = '4G network energy-saving monitoring with MIMO Sleep and Cell Sleep';
  }

  function replaceTopCardsAndTop5() {
    const topRow = $('.content .row.g-3.mb-3');
    if (!topRow || topRow.children.length < 3) return;

    topRow.children[0].innerHTML = `
      <div class="card h-100">
        <div class="card-body py-0">
          <div class="py-3 border-bottom border-translucent">
            <div class="d-flex align-items-center mb-2">
              <div class="d-flex align-items-center icon-wrapper-sm shadow-primary-100" style="transform: rotate(-7.45deg);"><span class="fa-solid fa-broadcast-tower text-primary fs-7 z-1 ms-2"></span></div>
              <p class="text-body-tertiary fs-9 mb-0 ms-2">Total deployed cells</p>
            </div>
            <p class="text-primary mt-2 fs-6 fw-bold mb-1">${nfmt(data.summary.deployedCells)}</p>
            <p class="mb-0 fs-9 text-body-tertiary">Cells with power-saving policy activated</p>
          </div>
          <div class="py-3">
            <div class="d-flex align-items-center mb-2">
              <div class="d-flex align-items-center icon-wrapper-sm shadow-info-100" style="transform: rotate(-7.45deg);"><span class="fa-solid fa-tower-cell text-info fs-7 z-1 ms-2"></span></div>
              <p class="text-body-tertiary fs-9 mb-0 ms-2">Total deployed sites</p>
            </div>
            <p class="text-info mt-2 fs-6 fw-bold mb-1">${nfmt(data.summary.deployedSites)}</p>
            <p class="mb-0 fs-9 text-body-tertiary">4G sites participating in the program</p>
          </div>
        </div>
      </div>
    `;

    topRow.children[1].innerHTML = `
      <div class="card h-100">
        <div class="card-body py-0">
          <div class="py-3 border-bottom border-translucent">
            <div class="d-flex align-items-center mb-2">
              <div class="d-flex align-items-center icon-wrapper-sm shadow-warning-100" style="transform: rotate(-7.45deg);"><span class="fa-solid fa-ban text-warning fs-7 z-1 ms-2"></span></div>
              <p class="text-body-tertiary fs-9 mb-0 ms-2">Total blacklisted cells</p>
            </div>
            <p class="text-warning mt-2 fs-6 fw-bold mb-1">${nfmt(data.summary.blacklistedCells)}</p>
            <p class="mb-0 fs-9 text-body-tertiary">Cells excluded from automated impact</p>
          </div>
          <div class="py-3">
            <div class="d-flex align-items-center mb-2">
              <div class="d-flex align-items-center icon-wrapper-sm shadow-danger-100" style="transform: rotate(-7.45deg);"><span class="fa-solid fa-percent text-danger fs-7 z-1 ms-2"></span></div>
              <p class="text-body-tertiary fs-9 mb-0 ms-2">Blacklist ratio</p>
            </div>
            <p class="text-danger mt-2 fs-6 fw-bold mb-1">${data.summary.blacklistRatio.toFixed(2)}%</p>
            <p class="mb-0 fs-9 text-body-tertiary">Blacklisted cells over total deployed cells</p>
          </div>
        </div>
      </div>
    `;

    const listBlock = topRow.children[2];
    const h5 = $('h5', listBlock);
    if (h5) h5.textContent = 'Top 5 provinces by energy saving';
    const ul = $('ul', listBlock);
    if (ul) {
      ul.innerHTML = data.topSavingsProvinces.map((item, idx) => `
        <li class="list-group-item bg-transparent list-group-crm fw-bold text-body fs-9 py-2">
          <div class="d-flex justify-content-between">
            <span class="fw-normal fs-9 mx-1"><span class="fw-bold">${idx + 1}. </span>${item.name}</span>
            <span>(${formatCompactCurrency(item.value)})</span>
          </div>
        </li>
      `).join('');
    }
  }

  function replaceContactsCreatedBlock() {
    const el = $('.echart-contacts-created');
    if (!el) return;
    const block = el.closest('.col-xxl-6');
    const h3 = $('h3', block);
    const p = $('p', block);
    if (h3) h3.textContent = 'Amount Saved';
    if (p) p.textContent = 'Saving value split by MIMO Sleep and Cell Sleep';
  }

  function replaceImpactTodayBlock() {
    const el = $('.echart-contact-by-source');
    if (!el) return;
    const outer = el.closest('.col-12.col-xxl-6') || el.closest('.col-xxl-6');
    const textCol = $('.col-sm-7, .col-md-8, .col-xxl-8', outer) || outer.querySelector('.col-sm-7');
    const title = outer.querySelector('h3');
    const subtitle = outer.querySelector('p.text-body-tertiary');
    if (title) title.textContent = 'Total Impacts Today';
    if (subtitle) subtitle.textContent = 'Daily execution distribution by action result';

    const cards = $$('.row.g-0 > div', outer).slice(0, 6);
    cards.forEach((col, idx) => {
      const item = data.impactByTypeToday[idx];
      if (!item) return;
      const label = col.querySelector('.mb-0.fs-9.text-body');
      const value = col.querySelector('h3');
      if (label) label.textContent = item.label;
      if (value) value.textContent = nfmt(item.value);
    });

    const center = $('[data-label="data-label"]', outer);
    if (center) center.textContent = nfmt(data.impactByTypeToday.reduce((sum, item) => sum + item.value, 0));
  }

  function replaceMonthlyImpactsBlock() {
    const el = $('.echarts-new-users');
    if (!el) return;
    const block = el.closest('.col-12.col-xxl-6');
    const h3 = $('h3', block);
    const p = $('p.text-body-tertiary', block);
    if (h3) h3.textContent = 'Monthly Impacts';
    if (p) p.textContent = 'Monthly count of energy-saving and rollback / autowake actions';

    const sections = $$('.row.g-6 > div', block);
    if (sections[0]) {
      const h4 = $('h4', sections[0]);
      const badge = $('.badge-label', sections[0]);
      if (h4) h4.innerHTML = `Energy-saving impacts :<span class="text-body-emphasis"> ${nfmt(data.monthlyImpacts.energySavingActions)}</span>`;
      if (badge) badge.textContent = `+${data.monthlyImpacts.savingDeltaPct}%`;
    }
    if (sections[1]) {
      const h4 = $('h4', sections[1]);
      const badge = $('.badge-label', sections[1]);
      if (h4) h4.innerHTML = `Rollback / autowake impacts :<span class="text-body-emphasis"> ${nfmt(data.monthlyImpacts.rollbackAutowake)}</span>`;
      if (badge) badge.textContent = `+${data.monthlyImpacts.rollbackDeltaPct}%`;
    }
  }

  function replaceAdClicksBlock() {
    const el = $('.echart-add-clicks-chart');
    if (!el) return;
    const block = el.closest('.col-12.col-xxl-6');
    const h3 = $('h3', block);
    const p = $('p.text-body-tertiary', block);
    if (h3) h3.textContent = 'Total Saving Amount';
    if (p) p.textContent = 'Monthly trend for MIMO Sleep, Cell Sleep, and combined saving';
  }

  function replaceDealForecastBlock() {
    const original = document.getElementById('dealForecastTable');
    if (!original) return;
    const block = original.closest('.col-12.col-xxl-6');
    block.innerHTML = `
      <div class="row align-items-start justify-content-between mb-4 g-3">
        <div class="col-auto">
          <h3>Saving Amount by Region <span class="fw-semibold">${formatCompactCurrency(getRegionGrandTotal())}</span></h3>
          <p class="text-body-tertiary mb-1">Region 1, Region 2, and Region 3 split by saving mode</p>
        </div>
        <div class="col-12 col-sm-4">
          <select class="form-select form-select-sm">
            <option>Current month</option>
            <option>Previous month</option>
            <option>Last 3 months</option>
          </select>
        </div>
      </div>
      <div class="echart-region-saving-split" style="min-height:220px;width:100%"></div>
      <h4 class="mt-4 mb-3">Saving Amount by Region</h4>
      <div class="border-top border-bottom-0">
        <div class="table-responsive scrollbar">
          <table class="table fs-9 mb-0">
            <thead>
              <tr>
                <th class="border-end border-translucent white-space-nowrap align-middle ps-0 text-uppercase text-body-tertiary" style="min-width:160px">Saving Mode</th>
                <th class="border-end border-translucent align-middle text-end px-3 text-uppercase text-body-tertiary">Region 1</th>
                <th class="border-end border-translucent align-middle text-end px-3 text-uppercase text-body-tertiary">Region 2</th>
                <th class="border-end border-translucent align-middle text-end px-3 text-uppercase text-body-tertiary">Region 3</th>
                <th class="align-middle text-end ps-3 text-uppercase text-body-tertiary">Total</th>
              </tr>
            </thead>
            <tbody id="powersaving-region-table-body"></tbody>
          </table>
        </div>
      </div>
    `;
    buildRegionTable();
  }

  function replaceBottomCards() {
    const lead = $('.echart-lead-conversion');
    if (lead) {
      const block = lead.closest('.card-body');
      const h3 = $('h3', block);
      const p = $('p', block);
      if (h3) h3.textContent = 'OSS Error Rate';
      if (p) p.textContent = 'Error ratio by OSS execution endpoint';
    }

    const revenue = $('.echart-revenue-target-conversion');
    if (revenue) {
      const block = revenue.closest('.card-body');
      const h3 = $('h3', block);
      const p = $('p', block);
      if (h3) h3.textContent = 'Bad Cell Ratio by Region';
      if (p) p.textContent = 'Bad CQI cells and bad throughput cells by region';
    }
  }

  function buildRegionTable() {
    const tbody = document.getElementById('powersaving-region-table-body');
    if (!tbody) return;

    const rows = data.regionSaving.modes.map((mode, idx) => {
      const r1 = data.regionSaving.values['Region 1'][idx];
      const r2 = data.regionSaving.values['Region 2'][idx];
      const r3 = data.regionSaving.values['Region 3'][idx];
      return { mode, r1, r2, r3, total: r1 + r2 + r3 };
    });

    const total = rows.reduce((acc, row) => {
      acc.r1 += row.r1;
      acc.r2 += row.r2;
      acc.r3 += row.r3;
      acc.total += row.total;
      return acc;
    }, { r1: 0, r2: 0, r3: 0, total: 0 });

    tbody.innerHTML = rows.map(row => `
      <tr>
        <td class="align-middle white-space-nowrap py-2 ps-0 px-3 fw-semibold">${row.mode}</td>
        <td class="align-middle white-space-nowrap text-end py-2 px-3">${formatCompactCurrency(row.r1)}</td>
        <td class="align-middle white-space-nowrap text-end py-2 px-3">${formatCompactCurrency(row.r2)}</td>
        <td class="align-middle white-space-nowrap text-end py-2 px-3">${formatCompactCurrency(row.r3)}</td>
        <td class="align-middle white-space-nowrap text-end py-2 ps-3">${formatCompactCurrency(row.total)}</td>
      </tr>
    `).join('') + `
      <tr>
        <td class="align-middle white-space-nowrap text-end fw-bold text-body-emphasis pt-2 lh-sm pb-0 px-3"></td>
        <td class="align-middle white-space-nowrap text-end fw-bold text-body-emphasis pt-2 lh-sm pb-0 px-3">${formatCompactCurrency(total.r1)}</td>
        <td class="align-middle white-space-nowrap text-end fw-bold text-body-emphasis pt-2 lh-sm pb-0 px-3">${formatCompactCurrency(total.r2)}</td>
        <td class="align-middle white-space-nowrap text-end fw-bold text-body-emphasis pt-2 lh-sm pb-0 px-3">${formatCompactCurrency(total.r3)}</td>
        <td class="align-middle white-space-nowrap text-end fw-bold text-body-emphasis pt-2 pb-0 ps-3">${formatCompactCurrency(total.total)}</td>
      </tr>
    `;
  }

  function getRegionGrandTotal() {
    return Object.values(data.regionSaving.values)
      .flat()
      .reduce((sum, value) => sum + value, 0);
  }

  function renderCharts() {
    const c = getThemeColors();
    const chartRefs = [];

    const contactsCreatedEl = $('.echart-contacts-created');
    if (contactsCreatedEl) {
      const chart = disposeAndInitChart(contactsCreatedEl);
      if (chart) {
        chart.setOption({
          ...baseOption(),
          color: [c.primary, c.info],
          legend: { top: 0, textStyle: { color: c.text } },
          xAxis: { ...baseOption().xAxis, type: 'category', data: data.savingsByMode.map(item => item.month) },
          yAxis: {
            ...baseOption().yAxis,
            type: 'value',
            axisLabel: { color: c.secondary, formatter: value => formatCompactCurrency(value) }
          },
          tooltip: { trigger: 'axis', valueFormatter: value => formatCurrency(value) },
          series: [
            { name: 'MIMO Sleep', type: 'bar', barMaxWidth: 22, data: data.savingsByMode.map(item => item.mimo) },
            { name: 'Cell Sleep', type: 'bar', barMaxWidth: 22, data: data.savingsByMode.map(item => item.cell) }
          ]
        });
        chartRefs.push(chart);
      }
    }

    const impactDonutEl = $('.echart-contact-by-source');
    if (impactDonutEl) {
      const chart = disposeAndInitChart(impactDonutEl);
      if (chart) {
        chart.setOption({
          color: [c.primary, c.success, c.infoLight, c.info, c.danger, c.warning],
          tooltip: {
            trigger: 'item',
            valueFormatter: value => nfmt(value)
          },
          series: [{
            name: 'Total impacts today',
            type: 'pie',
            radius: ['58%', '82%'],
            center: ['50%', '50%'],
            avoidLabelOverlap: true,
            itemStyle: { borderRadius: 4, borderColor: document.body.style.background || 'transparent', borderWidth: 2 },
            label: { show: false },
            data: data.impactByTypeToday.map(item => ({ name: item.label, value: item.value }))
          }]
        });
        chartRefs.push(chart);
      }
    }

    const newUsersEl = $('.echarts-new-users');
    if (newUsersEl) {
      const chart = disposeAndInitChart(newUsersEl);
      if (chart) {
        chart.setOption({
          ...baseOption(),
          grid: { left: 5, right: 5, top: 10, bottom: 0, containLabel: false },
          tooltip: { trigger: 'axis', valueFormatter: value => nfmt(value) },
          xAxis: { type: 'category', data: data.savingsByMode.map(item => item.month), show: false },
          yAxis: { type: 'value', show: false },
          series: [{
            name: 'Energy-saving impacts',
            type: 'line',
            smooth: true,
            symbol: 'none',
            lineStyle: { width: 3, color: c.info },
            areaStyle: { opacity: 0.12, color: c.info },
            data: data.monthlyImpacts.energySavingTrend
          }]
        });
        chartRefs.push(chart);
      }
    }

    const newLeadsEl = $('.echarts-new-leads');
    if (newLeadsEl) {
      const chart = disposeAndInitChart(newLeadsEl);
      if (chart) {
        chart.setOption({
          ...baseOption(),
          grid: { left: 5, right: 5, top: 10, bottom: 0, containLabel: false },
          tooltip: { trigger: 'axis', valueFormatter: value => nfmt(value) },
          xAxis: { type: 'category', data: data.savingsByMode.map(item => item.month), show: false },
          yAxis: { type: 'value', show: false },
          series: [{
            name: 'Rollback / autowake impacts',
            type: 'line',
            smooth: true,
            symbol: 'none',
            lineStyle: { width: 3, color: c.primary },
            areaStyle: { opacity: 0.12, color: c.primary },
            data: data.monthlyImpacts.rollbackTrend
          }]
        });
        chartRefs.push(chart);
      }
    }

    const adClicksEl = $('.echart-add-clicks-chart');
    if (adClicksEl) {
      const chart = disposeAndInitChart(adClicksEl);
      const months = data.savingsByMode.map(item => item.month);
      const mimo = data.savingsByMode.map(item => item.mimo);
      const cell = data.savingsByMode.map(item => item.cell);
      const total = data.savingsByMode.map(item => item.mimo + item.cell);
      if (chart) {
        chart.setOption({
          ...baseOption(),
          color: [c.primary, c.info, c.success],
          legend: { top: 0, textStyle: { color: c.text } },
          tooltip: { trigger: 'axis', valueFormatter: value => formatCurrency(value) },
          xAxis: { ...baseOption().xAxis, type: 'category', data: months },
          yAxis: {
            ...baseOption().yAxis,
            type: 'value',
            axisLabel: { color: c.secondary, formatter: value => formatCompactCurrency(value) }
          },
          series: [
            { name: 'MIMO Sleep', type: 'line', smooth: true, symbolSize: 6, data: mimo },
            { name: 'Cell Sleep', type: 'line', smooth: true, symbolSize: 6, data: cell },
            { name: 'Total Saving', type: 'line', smooth: true, symbolSize: 6, lineStyle: { width: 3 }, data: total }
          ]
        });
        chartRefs.push(chart);
      }
    }

    const regionSplitEl = $('.echart-region-saving-split');
    if (regionSplitEl) {
      const chart = disposeAndInitChart(regionSplitEl);
      const totals = ['Region 1', 'Region 2', 'Region 3'].map(region =>
        data.regionSaving.values[region][0] + data.regionSaving.values[region][1]
      );
      const grand = totals.reduce((sum, value) => sum + value, 0);
      if (chart) {
        chart.setOption({
          color: [c.primary, c.info, c.success],
          tooltip: {
            trigger: 'item',
            formatter: params => `${params.name}: ${formatCompactCurrency(params.value)}`
          },
          series: [{
            type: 'pie',
            radius: ['58%', '82%'],
            center: ['50%', '50%'],
            label: {
              color: c.text,
              formatter: params => `${params.name}\n${Math.round((params.value / grand) * 100)}%`
            },
            data: [
              { name: 'Region 1', value: totals[0] },
              { name: 'Region 2', value: totals[1] },
              { name: 'Region 3', value: totals[2] }
            ]
          }]
        });
        chartRefs.push(chart);
      }
    }

    const ossEl = $('.echart-lead-conversion');
    if (ossEl) {
      const chart = disposeAndInitChart(ossEl);
      if (chart) {
        chart.setOption({
          ...baseOption(),
          color: [c.primary],
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, valueFormatter: value => `${value}%` },
          grid: { left: 170, right: 20, top: 20, bottom: 20, containLabel: true },
          xAxis: {
            type: 'value',
            axisLabel: { color: c.secondary, formatter: value => `${value}%` },
            splitLine: { lineStyle: { color: c.border, type: 'dashed' } }
          },
          yAxis: {
            type: 'category',
            data: data.ossErrorRate.map(item => item.name),
            axisLabel: { color: c.secondary }
          },
          series: [{ type: 'bar', barMaxWidth: 18, data: data.ossErrorRate.map(item => item.value) }]
        });
        chartRefs.push(chart);
      }
    }

    const badCellEl = $('.echart-revenue-target-conversion');
    if (badCellEl) {
      const chart = disposeAndInitChart(badCellEl);
      if (chart) {
        chart.setOption({
          ...baseOption(),
          color: [c.primary, c.info],
          legend: { top: 0, textStyle: { color: c.text } },
          tooltip: { trigger: 'axis', valueFormatter: value => `${value}%` },
          xAxis: { ...baseOption().xAxis, type: 'category', data: data.badCellRatioByRegion.regions },
          yAxis: {
            ...baseOption().yAxis,
            type: 'value',
            axisLabel: { color: c.secondary, formatter: value => `${value}%` }
          },
          series: [
            { name: 'Bad CQI Cells', type: 'bar', barMaxWidth: 22, data: data.badCellRatioByRegion.cqi },
            { name: 'Bad Throughput Cells', type: 'bar', barMaxWidth: 22, data: data.badCellRatioByRegion.throughput }
          ]
        });
        chartRefs.push(chart);
      }
    }

    return chartRefs;
  }

  function initFeather() {
    if (window.feather) window.feather.replace();
  }

  let chartRefs = [];

  function rerenderCharts() {
    chartRefs.forEach(chart => chart && chart.dispose && chart.dispose());
    chartRefs = renderCharts();
  }

  function init() {
    replaceSidebarMenu();
    replacePageHeading();
    replaceTopCardsAndTop5();
    replaceContactsCreatedBlock();
    replaceImpactTodayBlock();
    replaceMonthlyImpactsBlock();
    replaceAdClicksBlock();
    replaceDealForecastBlock();
    replaceBottomCards();
    rerenderCharts();
    initFeather();
    window.addEventListener('resize', () => chartRefs.forEach(chart => chart && chart.resize && chart.resize()));
  }

  document.addEventListener('DOMContentLoaded', init);
})();

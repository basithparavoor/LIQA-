(function (global) {
  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  const CHEVRON_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
  const CALENDAR_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>';
  const CLOCK_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  const CHECK_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
  const SEARCH_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';

  let activePopover = null;
  let globalListenersReady = false;

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function isMobileViewport() {
    return global.innerWidth <= 640;
  }

  function closeActivePopover() {
    if (!activePopover) return;
    const prev = activePopover;
    activePopover = null;
    prev.cleanup();
  }

  function ensureGlobalListeners() {
    if (globalListenersReady) return;
    globalListenersReady = true;

    document.addEventListener('pointerdown', function (e) {
      if (!activePopover) return;
      if (activePopover.panel.contains(e.target) || activePopover.trigger.contains(e.target)) return;
      closeActivePopover();
    }, true);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && activePopover) {
        e.preventDefault();
        const trig = activePopover.trigger;
        closeActivePopover();
        trig.focus();
      }
    });

    global.addEventListener('resize', function () {
      if (activePopover && activePopover.reposition) {
        activePopover.reposition();
      }
    });
  }

  function mountPopover(trigger, panel, onClose) {
    closeActivePopover();
    ensureGlobalListeners();

    const backdrop = document.createElement('div');
    backdrop.className = 'ppBackdrop';
    backdrop.addEventListener('click', function () {
      closeActivePopover();
    });

    document.body.appendChild(backdrop);
    document.body.appendChild(panel);
    trigger.classList.add('open');
    trigger.setAttribute('aria-expanded', 'true');

    function reposition() {
      if (isMobileViewport()) {
        panel.classList.add('ppSheet');
        panel.style.top = '';
        panel.style.left = '';
        panel.style.width = '';
        backdrop.classList.add('visible');
        return;
      }

      panel.classList.remove('ppSheet');
      backdrop.classList.remove('visible');

      const rect = trigger.getBoundingClientRect();
      const vw = global.innerWidth;
      const vh = global.innerHeight;
      const minW = Math.max(rect.width, panel.dataset.minWidth ? Number(panel.dataset.minWidth) : rect.width);
      const width = Math.min(minW, vw - 24);
      panel.style.width = width + 'px';

      const panelH = Math.min(panel.scrollHeight || 340, 380);
      const spaceBelow = vh - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      const openAbove = spaceBelow < Math.min(panelH, 260) && spaceAbove > spaceBelow;

      let left = rect.left;
      if (left + width > vw - 12) left = Math.max(12, vw - width - 12);

      panel.style.left = Math.round(left) + 'px';
      if (openAbove) {
        panel.style.top = Math.max(12, Math.round(rect.top - Math.min(panelH, spaceAbove) - 6)) + 'px';
      } else {
        panel.style.top = Math.round(rect.bottom + 6) + 'px';
      }
    }

    reposition();
    requestAnimationFrame(reposition);

    const record = {
      trigger: trigger,
      panel: panel,
      reposition: reposition,
      cleanup: function () {
        trigger.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
        if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
        if (panel.parentNode) panel.parentNode.removeChild(panel);
        if (onClose) onClose();
      }
    };
    activePopover = record;
    return record;
  }

  function observeNativeControl(nativeEl, syncFn) {
    const obs = new MutationObserver(function () { syncFn(); });
    obs.observe(nativeEl, { attributes: true, attributeFilter: ['disabled', 'min', 'max', 'required'], childList: true });
    nativeEl.addEventListener('change', syncFn);
    nativeEl.addEventListener('input', syncFn);

    // Intercept programmatic .value setter so form.reset() or JS assignments stay visually synced
    const proto = nativeEl.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    const desc = Object.getOwnPropertyDescriptor(proto, 'value');
    if (desc && desc.get && desc.set) {
      Object.defineProperty(nativeEl, 'value', {
        configurable: true,
        get: function () { return desc.get.call(this); },
        set: function (v) {
          desc.set.call(this, v);
          syncFn();
        }
      });
    }
  }

  function wrapControl(nativeEl, extraClass) {
    const wrapper = document.createElement('div');
    wrapper.className = 'ppWrap ' + (extraClass || '');
    nativeEl.parentNode.insertBefore(wrapper, nativeEl);
    nativeEl.classList.add('ppNativeAnchor');
    nativeEl.tabIndex = -1;
    nativeEl.dataset.ppReady = '1';
    wrapper.appendChild(nativeEl);
    return wrapper;
  }

  /* ---------- 1. PREMIUM DROPDOWN ---------- */

  function enhanceSelect(selectEl) {
    if (!selectEl || selectEl.dataset.ppReady === '1' || selectEl.dataset.native === 'true') return null;

    const wrapper = wrapControl(selectEl, 'ppSelectWrap');
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'ppTrigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');

    const textSpan = document.createElement('span');
    textSpan.className = 'ppValueText';

    const iconSpan = document.createElement('span');
    iconSpan.className = 'ppChevron';
    iconSpan.innerHTML = CHEVRON_SVG;

    trigger.appendChild(textSpan);
    trigger.appendChild(iconSpan);
    wrapper.appendChild(trigger);

    function sync() {
      trigger.disabled = selectEl.disabled;
      wrapper.classList.toggle('isDisabled', selectEl.disabled);
      const selectedOpt = selectEl.options[selectEl.selectedIndex];
      const hasVal = selectEl.value !== '' && selectedOpt;
      if (hasVal) {
        textSpan.textContent = selectedOpt.textContent;
        textSpan.classList.remove('isPlaceholder');
      } else {
        const blankOpt = Array.from(selectEl.options).find(function (o) { return o.value === ''; });
        textSpan.textContent = blankOpt ? blankOpt.textContent : 'Select an option';
        textSpan.classList.add('isPlaceholder');
      }
    }

    function openMenu() {
      if (selectEl.disabled) return;
      if (activePopover && activePopover.trigger === trigger) {
        closeActivePopover();
        return;
      }

      const panel = document.createElement('div');
      panel.className = 'ppPanel ppMenu';
      panel.setAttribute('role', 'listbox');

      const opts = Array.from(selectEl.options);
      const nonBlankCount = opts.filter(function (o) { return o.value !== ''; }).length;
      let searchInput = null;

      if (nonBlankCount > 6) {
        const sWrap = document.createElement('div');
        sWrap.className = 'ppSearchWrap';
        const sIcon = document.createElement('span');
        sIcon.className = 'ppSearchIcon';
        sIcon.innerHTML = SEARCH_SVG;
        searchInput = document.createElement('input');
        searchInput.type = 'text';
        searchInput.className = 'ppSearchInput';
        searchInput.placeholder = 'Search options\u2026';
        sWrap.appendChild(sIcon);
        sWrap.appendChild(searchInput);
        panel.appendChild(sWrap);
      }

      const listEl = document.createElement('div');
      listEl.className = 'ppOptionsList';
      panel.appendChild(listEl);

      function renderOptions(query) {
        const q = (query || '').trim().toLowerCase();
        listEl.innerHTML = '';
        let shown = 0;

        opts.forEach(function (opt) {
          if (opt.value === '' && q) return;
          const label = opt.textContent || '';
          if (q && !label.toLowerCase().includes(q)) return;
          shown += 1;

          const item = document.createElement('button');
          item.type = 'button';
          item.className = 'ppOption' + (opt.value === selectEl.value ? ' selected' : '') + (opt.value === '' ? ' isClear' : '');
          item.setAttribute('role', 'option');
          item.setAttribute('aria-selected', opt.value === selectEl.value ? 'true' : 'false');

          const lbl = document.createElement('span');
          lbl.textContent = label;
          item.appendChild(lbl);

          if (opt.value === selectEl.value && opt.value !== '') {
            const chk = document.createElement('span');
            chk.className = 'ppCheck';
            chk.innerHTML = CHECK_SVG;
            item.appendChild(chk);
          }

          item.addEventListener('click', function () {
            selectEl.value = opt.value;
            selectEl.dispatchEvent(new Event('change', { bubbles: true }));
            sync();
            closeActivePopover();
            trigger.focus();
          });

          listEl.appendChild(item);
        });

        if (shown === 0) {
          const empty = document.createElement('div');
          empty.className = 'ppEmpty';
          empty.textContent = 'No matching options';
          listEl.appendChild(empty);
        }
      }

      renderOptions('');
      mountPopover(trigger, panel);

      if (searchInput && !isMobileViewport()) {
        setTimeout(function () { searchInput.focus(); }, 10);
      }
      if (searchInput) {
        searchInput.addEventListener('input', function () {
          renderOptions(searchInput.value);
        });
      }

      const selectedEl = listEl.querySelector('.ppOption.selected');
      if (selectedEl) {
        selectedEl.scrollIntoView({ block: 'nearest' });
      }
    }

    trigger.addEventListener('click', openMenu);
    observeNativeControl(selectEl, sync);
    sync();
    return { sync: sync, wrapper: wrapper };
  }

  /* ---------- 2. PREMIUM DATE PICKER ---------- */

  function parseIsoDate(str) {
    if (!str || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return null;
    const parts = str.split('-').map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function toIsoDate(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function formatDisplayDate(str) {
    const d = parseIsoDate(str);
    if (!d) return '';
    return DAYS_SHORT[d.getDay()] + ', ' + pad2(d.getDate()) + ' ' + MONTHS_SHORT[d.getMonth()] + ' ' + d.getFullYear();
  }

  function enhanceDateInput(inputEl) {
    if (!inputEl || inputEl.dataset.ppReady === '1' || inputEl.dataset.native === 'true') return null;

    const wrapper = wrapControl(inputEl, 'ppDateWrap');
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'ppTrigger';
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-expanded', 'false');

    const leftIcon = document.createElement('span');
    leftIcon.className = 'ppLeadIcon';
    leftIcon.innerHTML = CALENDAR_SVG;

    const textSpan = document.createElement('span');
    textSpan.className = 'ppValueText';

    const chevron = document.createElement('span');
    chevron.className = 'ppChevron';
    chevron.innerHTML = CHEVRON_SVG;

    trigger.appendChild(leftIcon);
    trigger.appendChild(textSpan);
    trigger.appendChild(chevron);
    wrapper.appendChild(trigger);

    function sync() {
      trigger.disabled = inputEl.disabled;
      wrapper.classList.toggle('isDisabled', inputEl.disabled);
      const formatted = formatDisplayDate(inputEl.value);
      if (formatted) {
        textSpan.textContent = formatted;
        textSpan.classList.remove('isPlaceholder');
      } else {
        textSpan.textContent = inputEl.placeholder || 'Select date';
        textSpan.classList.add('isPlaceholder');
      }
    }

    function openCalendar() {
      if (inputEl.disabled) return;
      if (activePopover && activePopover.trigger === trigger) {
        closeActivePopover();
        return;
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const selectedDate = parseIsoDate(inputEl.value);
      const minDate = parseIsoDate(inputEl.min);
      const maxDate = parseIsoDate(inputEl.max);

      let viewDate = selectedDate
        ? new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
        : (minDate && minDate > today
            ? new Date(minDate.getFullYear(), minDate.getMonth(), 1)
            : new Date(today.getFullYear(), today.getMonth(), 1));

      const panel = document.createElement('div');
      panel.className = 'ppPanel ppCalendar';
      panel.dataset.minWidth = '310';

      function commitDate(iso) {
        inputEl.value = iso;
        inputEl.dispatchEvent(new Event('input', { bubbles: true }));
        inputEl.dispatchEvent(new Event('change', { bubbles: true }));
        sync();
        closeActivePopover();
        trigger.focus();
      }

      function renderCalendar() {
        panel.innerHTML = '';
        const y = viewDate.getFullYear();
        const m = viewDate.getMonth();

        // Top nav
        const head = document.createElement('div');
        head.className = 'ppCalHead';

        const prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = 'ppNavBtn';
        prevBtn.innerHTML = '&lsaquo;';
        prevBtn.setAttribute('aria-label', 'Previous month');
        prevBtn.addEventListener('click', function () {
          viewDate = new Date(y, m - 1, 1);
          renderCalendar();
        });

        const titleWrap = document.createElement('div');
        titleWrap.className = 'ppCalTitleWrap';

        const monthSel = document.createElement('select');
        monthSel.className = 'ppMiniSelect';
        monthSel.dataset.native = 'true';
        MONTHS.forEach(function (name, idx) {
          const o = document.createElement('option');
          o.value = String(idx);
          o.textContent = name;
          monthSel.appendChild(o);
        });
        monthSel.value = String(m);
        monthSel.addEventListener('change', function () {
          viewDate = new Date(y, Number(monthSel.value), 1);
          renderCalendar();
        });

        const yearSel = document.createElement('select');
        yearSel.className = 'ppMiniSelect';
        yearSel.dataset.native = 'true';
        const baseYear = today.getFullYear();
        const startYear = Math.min(baseYear - 10, y - 2);
        const endYear = Math.max(baseYear + 10, y + 2);
        for (let yr = startYear; yr <= endYear; yr++) {
          const o = document.createElement('option');
          o.value = String(yr);
          o.textContent = String(yr);
          yearSel.appendChild(o);
        }
        yearSel.value = String(y);
        yearSel.addEventListener('change', function () {
          viewDate = new Date(Number(yearSel.value), m, 1);
          renderCalendar();
        });

        titleWrap.appendChild(monthSel);
        titleWrap.appendChild(yearSel);

        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'ppNavBtn';
        nextBtn.innerHTML = '&rsaquo;';
        nextBtn.setAttribute('aria-label', 'Next month');
        nextBtn.addEventListener('click', function () {
          viewDate = new Date(y, m + 1, 1);
          renderCalendar();
        });

        head.appendChild(prevBtn);
        head.appendChild(titleWrap);
        head.appendChild(nextBtn);
        panel.appendChild(head);

        // Weekdays row
        const wkRow = document.createElement('div');
        wkRow.className = 'ppWeekdays';
        WEEKDAYS.forEach(function (wd) {
          const s = document.createElement('span');
          s.textContent = wd;
          wkRow.appendChild(s);
        });
        panel.appendChild(wkRow);

        // Days grid
        const grid = document.createElement('div');
        grid.className = 'ppDaysGrid';

        const firstDow = new Date(y, m, 1).getDay();
        const daysInMonth = new Date(y, m + 1, 0).getDate();
        const prevMonthDays = new Date(y, m, 0).getDate();

        for (let i = 0; i < 42; i++) {
          let dayNum;
          let cellDate;
          let isOutside = false;

          if (i < firstDow) {
            dayNum = prevMonthDays - firstDow + i + 1;
            cellDate = new Date(y, m - 1, dayNum);
            isOutside = true;
          } else if (i >= firstDow + daysInMonth) {
            dayNum = i - (firstDow + daysInMonth) + 1;
            cellDate = new Date(y, m + 1, dayNum);
            isOutside = true;
          } else {
            dayNum = i - firstDow + 1;
            cellDate = new Date(y, m, dayNum);
          }

          const iso = toIsoDate(cellDate);
          const isBeforeMin = Boolean(minDate && cellDate < minDate);
          const isAfterMax = Boolean(maxDate && cellDate > maxDate);
          const isDisabled = isBeforeMin || isAfterMax;
          const isToday = cellDate.getTime() === today.getTime();
          const isSelected = Boolean(inputEl.value && inputEl.value === iso);

          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ppDay'
            + (isOutside ? ' outside' : '')
            + (isToday ? ' today' : '')
            + (isSelected ? ' selected' : '');
          btn.textContent = String(dayNum);
          btn.disabled = isDisabled;
          btn.addEventListener('click', function () {
            commitDate(iso);
          });
          grid.appendChild(btn);
        }

        panel.appendChild(grid);

        // Footer
        const foot = document.createElement('div');
        foot.className = 'ppFoot';

        const todayAllowed = !(minDate && today < minDate) && !(maxDate && today > maxDate);
        const todayBtn = document.createElement('button');
        todayBtn.type = 'button';
        todayBtn.className = 'ppFootBtn';
        todayBtn.textContent = 'Today';
        todayBtn.disabled = !todayAllowed;
        todayBtn.addEventListener('click', function () {
          commitDate(toIsoDate(today));
        });

        const clearBtn = document.createElement('button');
        clearBtn.type = 'button';
        clearBtn.className = 'ppFootBtn';
        clearBtn.textContent = 'Clear';
        clearBtn.disabled = !inputEl.value;
        clearBtn.addEventListener('click', function () {
          commitDate('');
        });

        foot.appendChild(todayBtn);
        foot.appendChild(clearBtn);
        panel.appendChild(foot);
      }

      renderCalendar();
      mountPopover(trigger, panel);
    }

    trigger.addEventListener('click', openCalendar);
    observeNativeControl(inputEl, sync);
    sync();
    return { sync: sync, wrapper: wrapper };
  }

  /* ---------- 3. PREMIUM TIME PICKER ---------- */

  function parseTime24(str) {
    if (!str || !/^\d{2}:\d{2}/.test(str)) return null;
    const parts = str.split(':').map(Number);
    return { hour24: parts[0], minute: parts[1] };
  }

  function formatDisplayTime(str) {
    const t = parseTime24(str);
    if (!t) return '';
    const ampm = t.hour24 >= 12 ? 'PM' : 'AM';
    let h12 = t.hour24 % 12;
    if (h12 === 0) h12 = 12;
    return pad2(h12) + ':' + pad2(t.minute) + ' ' + ampm;
  }

  function toTime24(h12, minute, ampm) {
    let h24 = Number(h12) % 12;
    if (ampm === 'PM') h24 += 12;
    return pad2(h24) + ':' + pad2(minute);
  }

  function enhanceTimeInput(inputEl) {
    if (!inputEl || inputEl.dataset.ppReady === '1' || inputEl.dataset.native === 'true') return null;

    const wrapper = wrapControl(inputEl, 'ppTimeWrap');
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'ppTrigger';
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-expanded', 'false');

    const leftIcon = document.createElement('span');
    leftIcon.className = 'ppLeadIcon';
    leftIcon.innerHTML = CLOCK_SVG;

    const textSpan = document.createElement('span');
    textSpan.className = 'ppValueText';

    const chevron = document.createElement('span');
    chevron.className = 'ppChevron';
    chevron.innerHTML = CHEVRON_SVG;

    trigger.appendChild(leftIcon);
    trigger.appendChild(textSpan);
    trigger.appendChild(chevron);
    wrapper.appendChild(trigger);

    function sync() {
      trigger.disabled = inputEl.disabled;
      wrapper.classList.toggle('isDisabled', inputEl.disabled);
      const formatted = formatDisplayTime(inputEl.value);
      if (formatted) {
        textSpan.textContent = formatted;
        textSpan.classList.remove('isPlaceholder');
      } else {
        textSpan.textContent = inputEl.placeholder || 'Select time';
        textSpan.classList.add('isPlaceholder');
      }
    }

    function openTimePicker() {
      if (inputEl.disabled) return;
      if (activePopover && activePopover.trigger === trigger) {
        closeActivePopover();
        return;
      }

      const parsed = parseTime24(inputEl.value);
      let selAmPm = parsed ? (parsed.hour24 >= 12 ? 'PM' : 'AM') : 'AM';
      let selHour = parsed ? (parsed.hour24 % 12 || 12) : 9;
      let selMin = parsed ? parsed.minute : 0;

      const panel = document.createElement('div');
      panel.className = 'ppPanel ppTime';
      panel.dataset.minWidth = '290';

      function commitTime(val24, shouldClose) {
        inputEl.value = val24;
        inputEl.dispatchEvent(new Event('input', { bubbles: true }));
        inputEl.dispatchEvent(new Event('change', { bubbles: true }));
        sync();
        if (shouldClose) {
          closeActivePopover();
          trigger.focus();
        }
      }

      function renderTime() {
        panel.innerHTML = '';

        // Quick presets
        const presets = document.createElement('div');
        presets.className = 'ppTimePresets';
        [
          ['09:00', '9:00 AM'],
          ['12:00', '12:00 PM'],
          ['15:00', '3:00 PM'],
          ['18:00', '6:00 PM']
        ].forEach(function (pair) {
          const pb = document.createElement('button');
          pb.type = 'button';
          pb.className = 'ppPresetChip' + (inputEl.value === pair[0] ? ' selected' : '');
          pb.textContent = pair[1];
          pb.addEventListener('click', function () {
            commitTime(pair[0], true);
          });
          presets.appendChild(pb);
        });
        panel.appendChild(presets);

        // Columns: Hour | Minute | AM/PM
        const cols = document.createElement('div');
        cols.className = 'ppTimeCols';

        function buildCol(titleText, items, activeVal, onPick) {
          const col = document.createElement('div');
          col.className = 'ppTimeCol';
          const lbl = document.createElement('div');
          lbl.className = 'ppTimeColLabel';
          lbl.textContent = titleText;
          const scroll = document.createElement('div');
          scroll.className = 'ppTimeScroll';

          items.forEach(function (it) {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'ppTimeCell' + (it.value === activeVal ? ' selected' : '');
            b.textContent = it.label;
            b.addEventListener('click', function () {
              onPick(it.value);
            });
            scroll.appendChild(b);
          });

          col.appendChild(lbl);
          col.appendChild(scroll);
          return col;
        }

        const hourItems = [];
        for (let h = 1; h <= 12; h++) hourItems.push({ value: h, label: pad2(h) });

        const minItems = [];
        for (let m = 0; m < 60; m += 1) minItems.push({ value: m, label: pad2(m) });

        const ampmItems = [{ value: 'AM', label: 'AM' }, { value: 'PM', label: 'PM' }];

        const hCol = buildCol('Hr', hourItems, selHour, function (h) {
          selHour = h;
          commitTime(toTime24(selHour, selMin, selAmPm), false);
          renderTime();
        });
        const mCol = buildCol('Min', minItems, selMin, function (m) {
          selMin = m;
          commitTime(toTime24(selHour, selMin, selAmPm), false);
          renderTime();
        });
        const apCol = buildCol('Period', ampmItems, selAmPm, function (ap) {
          selAmPm = ap;
          commitTime(toTime24(selHour, selMin, selAmPm), false);
          renderTime();
        });

        cols.appendChild(hCol);
        cols.appendChild(mCol);
        cols.appendChild(apCol);
        panel.appendChild(cols);

        // Footer
        const foot = document.createElement('div');
        foot.className = 'ppFoot';

        const nowBtn = document.createElement('button');
        nowBtn.type = 'button';
        nowBtn.className = 'ppFootBtn';
        nowBtn.textContent = 'Now';
        nowBtn.addEventListener('click', function () {
          const now = new Date();
          commitTime(pad2(now.getHours()) + ':' + pad2(now.getMinutes()), true);
        });

        const doneBtn = document.createElement('button');
        doneBtn.type = 'button';
        doneBtn.className = 'ppFootBtn primary';
        doneBtn.textContent = 'Done';
        doneBtn.addEventListener('click', function () {
          commitTime(toTime24(selHour, selMin, selAmPm), true);
        });

        foot.appendChild(nowBtn);
        foot.appendChild(doneBtn);
        panel.appendChild(foot);

        requestAnimationFrame(function () {
          panel.querySelectorAll('.ppTimeScroll').forEach(function (sc) {
            const sel = sc.querySelector('.ppTimeCell.selected');
            if (sel) {
              sc.scrollTop = Math.max(0, sel.offsetTop - sc.clientHeight / 2 + sel.clientHeight / 2);
            }
          });
        });
      }

      renderTime();
      mountPopover(trigger, panel);
    }

    trigger.addEventListener('click', openTimePicker);
    observeNativeControl(inputEl, sync);
    sync();
    return { sync: sync, wrapper: wrapper };
  }

  function enhanceContainer(root) {
    const scope = root || document;
    scope.querySelectorAll('select').forEach(enhanceSelect);
    scope.querySelectorAll('input[type="date"]').forEach(enhanceDateInput);
    scope.querySelectorAll('input[type="time"]').forEach(enhanceTimeInput);
  }

  global.PremiumPickers = {
    enhanceSelect: enhanceSelect,
    enhanceDateInput: enhanceDateInput,
    enhanceTimeInput: enhanceTimeInput,
    enhanceContainer: enhanceContainer,
    closeAll: closeActivePopover
  };
})(window);

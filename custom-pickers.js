(function (global) {
  const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

  const CHEVRON_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
  const CHECK_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
  const CLOCK_SVG = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>';

  let activeBackdrop = null;
  let activeMenuSelect = null;
  let activeMenuTrigger = null;
  let activeMenuSearchQuery = '';
  let floatingMenuEl = null;
  let globalBound = false;
  let selectObserver = null;
  let selectProtoPatched = false;
  let touchStartPos = null;
  let touchMovedBeyondThreshold = false;

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function dispatchValueChange(el) {
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function closePickers() {
    if (activeBackdrop && activeBackdrop.parentNode) {
      activeBackdrop.parentNode.removeChild(activeBackdrop);
    }
    activeBackdrop = null;
    closeFloatingSelectMenu();
  }

  /* =========================================================
     1. CUSTOM DATE PICKER
     ========================================================= */

  function parseIsoDate(str) {
    if (!str || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return null;
    const p = str.split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }

  function formatIsoDate(y, m, d) {
    return y + '-' + pad2(m + 1) + '-' + pad2(d);
  }

  function openDatePicker(inputEl) {
    if (!inputEl || inputEl.disabled || inputEl.readOnly) return;
    closePickers();

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const currentYear = today.getFullYear();

    const initial = parseIsoDate(inputEl.value);
    const minDate = parseIsoDate(inputEl.min);
    const maxDate = parseIsoDate(inputEl.max);

    let selDate = initial ? new Date(initial.getTime()) : new Date(today.getTime());
    if (minDate && selDate < minDate) selDate = new Date(minDate.getTime());
    if (maxDate && selDate > maxDate) selDate = new Date(maxDate.getTime());

    let viewYear = selDate.getFullYear();
    let viewMonth = selDate.getMonth();
    let openPopoverKind = null; // 'month' | 'year' | null

    const backdrop = document.createElement('div');
    backdrop.className = 'festos-picker-backdrop';
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closePickers();
    });

    const card = document.createElement('div');
    card.className = 'festos-datepicker-card';
    card.addEventListener('click', function (e) {
      if (!e.target.closest('.festos-dp-pill-wrap')) {
        if (openPopoverKind) {
          openPopoverKind = null;
          render();
        }
      }
    });

    function festosConfirmDate() {
      const iso = formatIsoDate(selDate.getFullYear(), selDate.getMonth(), selDate.getDate());
      inputEl.value = iso;
      dispatchValueChange(inputEl);
      closePickers();
    }

    function render() {
      card.innerHTML = '';

      // Header + 3D Emerald Badge
      const top = document.createElement('div');
      top.className = 'festos-dp-top';

      const titleGroup = document.createElement('div');
      titleGroup.className = 'festos-dp-title-group';

      const title = document.createElement('h3');
      title.className = 'festos-dp-title';
      title.textContent = 'Select Date';
      titleGroup.appendChild(title);

      const pills = document.createElement('div');
      pills.className = 'festos-dp-pills';

      // Month Pill
      const mWrap = document.createElement('div');
      mWrap.className = 'festos-dp-pill-wrap';
      const mBtn = document.createElement('button');
      mBtn.type = 'button';
      mBtn.className = 'festos-dp-pill-btn' + (openPopoverKind === 'month' ? ' active' : '');
      mBtn.innerHTML = '<span>' + MONTHS_SHORT[viewMonth] + '</span>' + CHEVRON_SVG;
      mBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        openPopoverKind = openPopoverKind === 'month' ? null : 'month';
        render();
      });
      mWrap.appendChild(mBtn);

      if (openPopoverKind === 'month') {
        const pop = document.createElement('div');
        pop.className = 'festos-dp-popover';
        MONTHS_SHORT.forEach(function (mName, mIdx) {
          const item = document.createElement('button');
          item.type = 'button';
          item.className = 'festos-dp-popover-item' + (mIdx === viewMonth ? ' selected' : '');
          item.textContent = mName;
          item.addEventListener('click', function (e) {
            e.stopPropagation();
            viewMonth = mIdx;
            openPopoverKind = null;
            render();
          });
          pop.appendChild(item);
        });
        mWrap.appendChild(pop);
      }

      // Year Pill
      const yWrap = document.createElement('div');
      yWrap.className = 'festos-dp-pill-wrap';
      const yBtn = document.createElement('button');
      yBtn.type = 'button';
      yBtn.className = 'festos-dp-pill-btn' + (openPopoverKind === 'year' ? ' active' : '');
      yBtn.innerHTML = '<span>' + viewYear + '</span>' + CHEVRON_SVG;
      yBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        openPopoverKind = openPopoverKind === 'year' ? null : 'year';
        render();
      });
      yWrap.appendChild(yBtn);

      if (openPopoverKind === 'year') {
        const pop = document.createElement('div');
        pop.className = 'festos-dp-popover';
        const minYr = Math.min(currentYear - 12, viewYear - 2);
        const maxYr = Math.max(currentYear + 12, viewYear + 2);
        for (let yr = minYr; yr <= maxYr; yr++) {
          const item = document.createElement('button');
          item.type = 'button';
          item.className = 'festos-dp-popover-item' + (yr === viewYear ? ' selected' : '');
          item.textContent = String(yr);
          item.addEventListener('click', function (e) {
            e.stopPropagation();
            viewYear = yr;
            openPopoverKind = null;
            render();
          });
          pop.appendChild(item);
        }
        yWrap.appendChild(pop);
      }

      pills.appendChild(mWrap);
      pills.appendChild(yWrap);
      titleGroup.appendChild(pills);

      // 3D Calendar Badge
      const badge = document.createElement('div');
      badge.className = 'festos-dp-badge';
      badge.innerHTML =
        '<div class="festos-dp-rings"><span></span><span></span></div>' +
        '<div class="festos-dp-badge-day">' + pad2(selDate.getDate()) + '</div>' +
        '<div class="festos-dp-badge-mon">' + MONTHS_SHORT[selDate.getMonth()] + '</div>';

      top.appendChild(titleGroup);
      top.appendChild(badge);
      card.appendChild(top);

      // Weekdays
      const wkRow = document.createElement('div');
      wkRow.className = 'festos-dp-weekdays';
      WEEKDAYS.forEach(function (wd, idx) {
        const s = document.createElement('span');
        if (idx === 0) s.className = 'sun';
        s.textContent = wd;
        wkRow.appendChild(s);
      });
      card.appendChild(wkRow);

      // 7-column Grid (42 cells)
      const grid = document.createElement('div');
      grid.className = 'festos-dp-grid';

      const firstDow = new Date(viewYear, viewMonth, 1).getDay();
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
      const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

      for (let i = 0; i < 42; i++) {
        let dayNum;
        let cellDate;
        let isOther = false;

        if (i < firstDow) {
          dayNum = prevMonthDays - firstDow + i + 1;
          cellDate = new Date(viewYear, viewMonth - 1, dayNum);
          isOther = true;
        } else if (i >= firstDow + daysInMonth) {
          dayNum = i - (firstDow + daysInMonth) + 1;
          cellDate = new Date(viewYear, viewMonth + 1, dayNum);
          isOther = true;
        } else {
          dayNum = i - firstDow + 1;
          cellDate = new Date(viewYear, viewMonth, dayNum);
        }

        const isDisabled = Boolean((minDate && cellDate < minDate) || (maxDate && cellDate > maxDate));
        const isToday = cellDate.getTime() === today.getTime();
        const isSelected = cellDate.getTime() === selDate.getTime();

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'festos-dp-day'
          + (isOther ? ' other-month' : '')
          + (isToday ? ' today' : '')
          + (isSelected ? ' selected' : '');
        btn.textContent = String(dayNum);
        btn.disabled = isDisabled;

        btn.addEventListener('click', function () {
          selDate = new Date(cellDate.getTime());
          viewYear = cellDate.getFullYear();
          viewMonth = cellDate.getMonth();
          openPopoverKind = null;
          render();
        });

        btn.addEventListener('dblclick', function () {
          if (isDisabled) return;
          selDate = new Date(cellDate.getTime());
          festosConfirmDate();
        });

        grid.appendChild(btn);
      }

      card.appendChild(grid);

      // Footer
      const actions = document.createElement('div');
      actions.className = 'festos-picker-actions';

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'festos-btn-ghost';
      cancelBtn.textContent = 'Cancel';
      cancelBtn.addEventListener('click', closePickers);

      const confirmBtn = document.createElement('button');
      confirmBtn.type = 'button';
      confirmBtn.className = 'festos-btn-confirm';
      confirmBtn.textContent = 'Confirm Date';
      confirmBtn.addEventListener('click', festosConfirmDate);

      actions.appendChild(cancelBtn);
      actions.appendChild(confirmBtn);
      card.appendChild(actions);
    }

    render();
    backdrop.appendChild(card);
    document.body.appendChild(backdrop);
    activeBackdrop = backdrop;
  }

  /* =========================================================
     2. CUSTOM TIME PICKER
     ========================================================= */

  function parseInitialTime(str) {
    const clean = String(str || '').trim();
    // 12-hour: HH:MM AM/PM
    const m12 = clean.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (m12) {
      let h = Math.min(12, Math.max(1, Number(m12[1])));
      const m = Math.min(59, Math.max(0, Number(m12[2])));
      const ampm = m12[3].toUpperCase();
      return { hour12: h, minute: m, ampm: ampm };
    }
    // 24-hour: HH:MM or HH:MM:SS
    const m24 = clean.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
    if (m24) {
      const h24 = Math.min(23, Math.max(0, Number(m24[1])));
      const m = Math.min(59, Math.max(0, Number(m24[2])));
      const ampm = h24 >= 12 ? 'PM' : 'AM';
      const h12 = h24 % 12 || 12;
      return { hour12: h12, minute: m, ampm: ampm };
    }
    // Default 11:45 PM when empty
    return { hour12: 11, minute: 45, ampm: 'PM' };
  }

  function to24HourString(hour12, minute, ampm) {
    let h24 = Number(hour12) % 12;
    if (ampm === 'PM') h24 += 12;
    return pad2(h24) + ':' + pad2(minute);
  }

  function openTimePicker(inputEl) {
    if (!inputEl || inputEl.disabled || inputEl.readOnly) return;
    closePickers();

    const init = parseInitialTime(inputEl.value);
    let selHour = init.hour12;
    let selMinute = init.minute;
    let selAmPm = init.ampm;
    let mode = 'hour'; // 'hour' | 'minute'
    let isDragging = false;
    let dragTimer = null;

    const backdrop = document.createElement('div');
    backdrop.className = 'festos-picker-backdrop';
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closePickers();
    });

    const card = document.createElement('div');
    card.className = 'festos-timepicker-card';

    function festosConfirmTime() {
      inputEl.value = to24HourString(selHour, selMinute, selAmPm);
      dispatchValueChange(inputEl);
      closePickers();
    }

    let hourBtnEl, minBtnEl, amBtnEl, pmBtnEl, clockWrapEl, handEl, tickEls = [];

    function updateClockVisuals() {
      if (hourBtnEl) {
        hourBtnEl.textContent = pad2(selHour);
        hourBtnEl.classList.toggle('active', mode === 'hour');
      }
      if (minBtnEl) {
        minBtnEl.textContent = pad2(selMinute);
        minBtnEl.classList.toggle('active', mode === 'minute');
      }
      if (amBtnEl) amBtnEl.classList.toggle('active', selAmPm === 'AM');
      if (pmBtnEl) pmBtnEl.classList.toggle('active', selAmPm === 'PM');

      if (handEl) {
        const deg = mode === 'hour' ? (selHour % 12) * 30 : selMinute * 6;
        handEl.style.transform = 'translateX(-50%) rotate(' + deg + 'deg)';
        handEl.classList.toggle('is-dragging', isDragging);
      }

      tickEls.forEach(function (t) {
        const val = Number(t.dataset.val);
        const isAct = mode === 'hour' ? (val === selHour) : (val === selMinute);
        t.classList.toggle('active', isAct);
      });
    }

    function buildClockTicks() {
      tickEls.forEach(function (t) { if (t.parentNode) t.parentNode.removeChild(t); });
      tickEls = [];
      const radius = 82;
      const center = 105;

      for (let i = 0; i < 12; i++) {
        const angleDeg = i * 30;
        const rad = (angleDeg - 90) * (Math.PI / 180);
        const x = center + radius * Math.cos(rad);
        const y = center + radius * Math.sin(rad);
        const val = mode === 'hour' ? (i === 0 ? 12 : i) : (i * 5);

        const tick = document.createElement('div');
        tick.className = 'festos-tp-tick';
        tick.dataset.val = String(val);
        tick.textContent = mode === 'hour' ? String(val) : pad2(val);
        tick.style.left = x + 'px';
        tick.style.top = y + 'px';
        clockWrapEl.appendChild(tick);
        tickEls.push(tick);
      }
      updateClockVisuals();
    }

    function festosUpdateClockByCoords(clientX, clientY, allowSingleMinute) {
      const rect = clockWrapEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let angle = Math.atan2(clientY - cy, clientX - cx) * (180 / Math.PI) + 90;
      if (angle < 0) angle += 360;

      if (mode === 'hour') {
        let h = Math.round(angle / 30) % 12;
        if (h === 0) h = 12;
        selHour = h;
      } else {
        if (allowSingleMinute) {
          selMinute = Math.round(angle / 6) % 60;
        } else {
          selMinute = (Math.round(angle / 30) * 5) % 60;
        }
      }
      updateClockVisuals();
    }

    function festosStartClockDrag(startEvent) {
      startEvent.preventDefault();
      if (dragTimer) {
        clearTimeout(dragTimer);
        dragTimer = null;
      }
      isDragging = true;
      let moved = false;
      const startPt = startEvent.touches ? startEvent.touches[0] : startEvent;
      festosUpdateClockByCoords(startPt.clientX, startPt.clientY, false);

      function onMove(ev) {
        const pt = ev.touches ? ev.touches[0] : ev;
        if (Math.hypot(pt.clientX - startPt.clientX, pt.clientY - startPt.clientY) > 4) {
          moved = true;
        }
        festosUpdateClockByCoords(pt.clientX, pt.clientY, moved);
      }

      function onEnd(ev) {
        isDragging = false;
        const pt = (ev.changedTouches && ev.changedTouches[0]) ? ev.changedTouches[0] : ev;
        if (pt && typeof pt.clientX === 'number') {
          festosUpdateClockByCoords(pt.clientX, pt.clientY, moved);
        } else {
          updateClockVisuals();
        }
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onEnd);
        document.removeEventListener('touchmove', onMove);
        document.removeEventListener('touchend', onEnd);
        document.removeEventListener('touchcancel', onEnd);

        if (mode === 'hour') {
          dragTimer = setTimeout(function () {
            mode = 'minute';
            buildClockTicks();
          }, 190);
        }
      }

      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onEnd);
      document.addEventListener('touchmove', onMove, { passive: false });
      document.addEventListener('touchend', onEnd);
      document.addEventListener('touchcancel', onEnd);
    }

    // Build DOM
    const top = document.createElement('div');
    top.className = 'festos-tp-top';
    const title = document.createElement('h3');
    title.className = 'festos-tp-title';
    title.textContent = 'Select Time';
    const badge = document.createElement('div');
    badge.className = 'festos-tp-badge';
    badge.innerHTML = CLOCK_SVG;
    top.appendChild(title);
    top.appendChild(badge);
    card.appendChild(top);

    const digital = document.createElement('div');
    digital.className = 'festos-tp-digital';

    const digits = document.createElement('div');
    digits.className = 'festos-tp-digits';

    hourBtnEl = document.createElement('button');
    hourBtnEl.type = 'button';
    hourBtnEl.className = 'festos-tp-digit-btn';
    hourBtnEl.addEventListener('click', function () {
      mode = 'hour';
      buildClockTicks();
    });

    const colon = document.createElement('span');
    colon.className = 'festos-tp-colon';
    colon.textContent = ':';

    minBtnEl = document.createElement('button');
    minBtnEl.type = 'button';
    minBtnEl.className = 'festos-tp-digit-btn';
    minBtnEl.addEventListener('click', function () {
      mode = 'minute';
      buildClockTicks();
    });

    digits.appendChild(hourBtnEl);
    digits.appendChild(colon);
    digits.appendChild(minBtnEl);

    const ampmBox = document.createElement('div');
    ampmBox.className = 'festos-tp-ampm-box';
    amBtnEl = document.createElement('button');
    amBtnEl.type = 'button';
    amBtnEl.className = 'festos-tp-ampm-btn';
    amBtnEl.textContent = 'AM';
    amBtnEl.addEventListener('click', function () {
      selAmPm = 'AM';
      updateClockVisuals();
    });

    pmBtnEl = document.createElement('button');
    pmBtnEl.type = 'button';
    pmBtnEl.className = 'festos-tp-ampm-btn';
    pmBtnEl.textContent = 'PM';
    pmBtnEl.addEventListener('click', function () {
      selAmPm = 'PM';
      updateClockVisuals();
    });

    ampmBox.appendChild(amBtnEl);
    ampmBox.appendChild(pmBtnEl);
    digital.appendChild(digits);
    digital.appendChild(ampmBox);
    card.appendChild(digital);

    clockWrapEl = document.createElement('div');
    clockWrapEl.className = 'festos-tp-clock-wrap';
    const centerDot = document.createElement('div');
    centerDot.className = 'festos-tp-center-dot';
    handEl = document.createElement('div');
    handEl.className = 'festos-tp-clock-hand';
    const knob = document.createElement('div');
    knob.className = 'festos-tp-hand-knob';
    handEl.appendChild(knob);
    clockWrapEl.appendChild(centerDot);
    clockWrapEl.appendChild(handEl);
    clockWrapEl.addEventListener('mousedown', festosStartClockDrag);
    clockWrapEl.addEventListener('touchstart', festosStartClockDrag, { passive: false });
    card.appendChild(clockWrapEl);

    const actions = document.createElement('div');
    actions.className = 'festos-picker-actions';
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'festos-btn-ghost';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.addEventListener('click', closePickers);

    const confirmBtn = document.createElement('button');
    confirmBtn.type = 'button';
    confirmBtn.className = 'festos-btn-confirm';
    confirmBtn.textContent = 'Confirm Time';
    confirmBtn.addEventListener('click', festosConfirmTime);

    actions.appendChild(cancelBtn);
    actions.appendChild(confirmBtn);
    card.appendChild(actions);

    buildClockTicks();
    backdrop.appendChild(card);
    document.body.appendChild(backdrop);
    activeBackdrop = backdrop;
  }

  /* =========================================================
     3. CUSTOM SELECT DROPDOWN PORTAL
     ========================================================= */

  function ensureFloatingSelectMenu() {
    if (floatingMenuEl && floatingMenuEl.parentNode) return floatingMenuEl;
    floatingMenuEl = document.createElement('div');
    floatingMenuEl.id = 'festosFloatingSelectMenu';
    floatingMenuEl.setAttribute('role', 'listbox');
    document.body.appendChild(floatingMenuEl);
    return floatingMenuEl;
  }

  function closeFloatingSelectMenu() {
    if (floatingMenuEl) {
      floatingMenuEl.classList.remove('is-open');
      floatingMenuEl.innerHTML = '';
    }
    if (activeMenuTrigger) {
      activeMenuTrigger.classList.remove('is-open');
      activeMenuTrigger.setAttribute('aria-expanded', 'false');
    }
    activeMenuSelect = null;
    activeMenuTrigger = null;
    activeMenuSearchQuery = '';
  }

  function positionFloatingMenu(trigger) {
    if (!floatingMenuEl || !trigger) return;
    const rect = trigger.getBoundingClientRect();
    const vw = global.innerWidth;
    const vh = global.innerHeight;
    const isMobile = vw <= 768;

    const menuHeight = Math.min(floatingMenuEl.scrollHeight || 260, 280);
    const spaceBelow = vh - rect.bottom - 10;
    const spaceAbove = rect.top - 10;

    if (isMobile) {
      floatingMenuEl.style.width = 'calc(100vw - 24px)';
      floatingMenuEl.style.left = '12px';
      const flipUp = spaceBelow < 210 && spaceAbove > spaceBelow;
      if (flipUp) {
        floatingMenuEl.style.top = Math.max(12, Math.round(rect.top - Math.min(menuHeight, spaceAbove) - 6)) + 'px';
      } else {
        floatingMenuEl.style.top = Math.round(rect.bottom + 6) + 'px';
      }
      return;
    }

    const width = Math.min(Math.max(rect.width, 180), vw - 24);
    let left = rect.left;
    if (left + width > vw - 12) left = Math.max(12, vw - width - 12);

    const flipUp = spaceBelow < 240 && spaceAbove > spaceBelow;
    floatingMenuEl.style.width = Math.round(width) + 'px';
    floatingMenuEl.style.left = Math.round(left) + 'px';
    if (flipUp) {
      floatingMenuEl.style.top = Math.max(12, Math.round(rect.top - Math.min(menuHeight, spaceAbove) - 6)) + 'px';
    } else {
      floatingMenuEl.style.top = Math.round(rect.bottom + 6) + 'px';
    }
  }

  function renderFloatingMenuOptions(selectEl, trigger) {
    const menu = ensureFloatingSelectMenu();
    menu.innerHTML = '';

    const totalOpts = selectEl.options.length;
    let searchInput = null;

    if (totalOpts > 7) {
      const sWrap = document.createElement('div');
      sWrap.className = 'festos-select-search-wrap';
      searchInput = document.createElement('input');
      searchInput.type = 'text';
      searchInput.className = 'festos-select-search';
      searchInput.placeholder = 'Search options\u2026';
      searchInput.value = activeMenuSearchQuery;
      sWrap.appendChild(searchInput);
      menu.appendChild(sWrap);
    }

    const listEl = document.createElement('div');
    listEl.className = 'festos-select-list';
    menu.appendChild(listEl);

    function populateList(query) {
      activeMenuSearchQuery = query || '';
      const q = activeMenuSearchQuery.trim().toLowerCase();
      listEl.innerHTML = '';
      let count = 0;

      function appendOptionBtn(opt) {
        const label = opt.textContent || '';
        if (opt.value === '' && q) return;
        if (q && !label.toLowerCase().includes(q)) return;
        count += 1;

        const isSel = selectEl.value === opt.value && opt.selected;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'festos-select-option'
          + (isSel && opt.value !== '' ? ' selected' : '')
          + (opt.value === '' ? ' is-empty-opt' : '');
        btn.disabled = opt.disabled;
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', isSel ? 'true' : 'false');

        const span = document.createElement('span');
        span.textContent = label;
        btn.appendChild(span);

        if (isSel && opt.value !== '') {
          const chk = document.createElement('span');
          chk.className = 'festos-select-check';
          chk.innerHTML = CHECK_SVG;
          btn.appendChild(chk);
        }

        btn.addEventListener('touchstart', function (ev) {
          const pt = ev.touches[0];
          touchStartPos = { x: pt.clientX, y: pt.clientY };
          touchMovedBeyondThreshold = false;
        }, { passive: true });

        btn.addEventListener('touchmove', function (ev) {
          if (!touchStartPos) return;
          const pt = ev.touches[0];
          if (Math.hypot(pt.clientX - touchStartPos.x, pt.clientY - touchStartPos.y) > 8) {
            touchMovedBeyondThreshold = true;
          }
        }, { passive: true });

        btn.addEventListener('click', function (ev) {
          if (touchMovedBeyondThreshold) {
            ev.preventDefault();
            touchMovedBeyondThreshold = false;
            return;
          }
          selectEl.value = opt.value;
          dispatchValueChange(selectEl);
          syncSelectTrigger(selectEl, trigger);
          closeFloatingSelectMenu();
          trigger.focus();
        });

        listEl.appendChild(btn);
      }

      Array.from(selectEl.children).forEach(function (child) {
        if (child.tagName === 'OPTGROUP') {
          const groupOpts = Array.from(child.children).filter(function (o) {
            if (!q) return true;
            return o.value !== '' && (o.textContent || '').toLowerCase().includes(q);
          });
          if (groupOpts.length) {
            const grpHdr = document.createElement('div');
            grpHdr.className = 'festos-select-optgroup';
            grpHdr.textContent = child.label || '';
            listEl.appendChild(grpHdr);
            groupOpts.forEach(appendOptionBtn);
          }
        } else if (child.tagName === 'OPTION') {
          appendOptionBtn(child);
        }
      });

      if (count === 0) {
        const empty = document.createElement('div');
        empty.className = 'festos-select-empty';
        empty.textContent = 'No matching options';
        listEl.appendChild(empty);
      }
    }

    populateList(activeMenuSearchQuery);
    menu.classList.add('is-open');
    positionFloatingMenu(trigger);
    requestAnimationFrame(function () {
      positionFloatingMenu(trigger);
      const selectedEl = listEl.querySelector('.festos-select-option.selected');
      if (selectedEl) selectedEl.scrollIntoView({ block: 'nearest' });
    });

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        populateList(searchInput.value);
        positionFloatingMenu(trigger);
      });
      if (global.innerWidth > 768) {
        setTimeout(function () { searchInput.focus(); }, 10);
      }
    }
  }

  function openFloatingSelectMenu(selectEl, trigger) {
    if (selectEl.disabled) return;
    if (activeMenuSelect === selectEl) {
      closeFloatingSelectMenu();
      return;
    }
    closePickers();
    activeMenuSelect = selectEl;
    activeMenuTrigger = trigger;
    activeMenuSearchQuery = '';
    trigger.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    renderFloatingMenuOptions(selectEl, trigger);
  }

  function syncSelectTrigger(selectEl, trigger) {
    if (!selectEl || !trigger) return;
    const labelEl = trigger.querySelector('.festos-select-label');
    if (!labelEl) return;

    trigger.classList.toggle('is-disabled', selectEl.disabled);
    trigger.setAttribute('aria-disabled', selectEl.disabled ? 'true' : 'false');

    const selectedOpt = selectEl.options[selectEl.selectedIndex];
    const hasVal = Boolean(selectedOpt && selectEl.value !== '');
    if (hasVal) {
      labelEl.textContent = selectedOpt.textContent;
      labelEl.classList.remove('is-placeholder');
    } else {
      const placeholderOpt = Array.from(selectEl.options).find(function (o) { return o.value === ''; }) || selectedOpt;
      labelEl.textContent = placeholderOpt ? placeholderOpt.textContent : 'Select an option';
      labelEl.classList.add('is-placeholder');
    }
  }

  function patchSelectValueSetter() {
    if (selectProtoPatched) return;
    selectProtoPatched = true;
    const desc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
    if (!desc || !desc.get || !desc.set) return;
    Object.defineProperty(HTMLSelectElement.prototype, 'value', {
      configurable: true,
      get: function () { return desc.get.call(this); },
      set: function (v) {
        desc.set.call(this, v);
        if (this._festosTrigger) {
          syncSelectTrigger(this, this._festosTrigger);
        }
      }
    });
  }

  function enhanceSingleSelect(selectEl) {
    if (!selectEl || selectEl.tagName !== 'SELECT') return null;
    if (selectEl.dataset.festosEnhanced === 'true') return selectEl._festosTrigger || null;
    if (selectEl.classList.contains('no-custom-select') || selectEl.multiple) return null;

    patchSelectValueSetter();
    selectEl.dataset.festosEnhanced = 'true';

    const wrap = document.createElement('div');
    wrap.className = 'festos-select-wrap';
    if (selectEl.parentNode) {
      selectEl.parentNode.insertBefore(wrap, selectEl);
    }
    selectEl.classList.add('festos-native-hidden');
    selectEl.tabIndex = -1;
    wrap.appendChild(selectEl);

    const trigger = document.createElement('div');
    trigger.className = 'festos-custom-select-trigger';
    if (selectEl.id) trigger.id = 'festos-for-' + selectEl.id;
    Array.from(selectEl.classList).forEach(function (cls) {
      if (cls !== 'festos-native-hidden') {
        trigger.classList.add('festos-from-' + cls);
      }
    });
    trigger.setAttribute('role', 'combobox');
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.tabIndex = 0;

    const labelSpan = document.createElement('span');
    labelSpan.className = 'festos-select-label';
    const chevSpan = document.createElement('span');
    chevSpan.className = 'festos-select-chevron';
    chevSpan.innerHTML = CHEVRON_SVG;

    trigger.appendChild(labelSpan);
    trigger.appendChild(chevSpan);
    wrap.appendChild(trigger);

    selectEl._festosTrigger = trigger;
    syncSelectTrigger(selectEl, trigger);

    trigger.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      openFloatingSelectMenu(selectEl, trigger);
    });

    trigger.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        openFloatingSelectMenu(selectEl, trigger);
      } else if (e.key === 'Escape' && activeMenuSelect === selectEl) {
        e.preventDefault();
        closeFloatingSelectMenu();
      }
    });

    selectEl.addEventListener('change', function () {
      syncSelectTrigger(selectEl, trigger);
    });

    // Per-select observer to sync dynamically updated <option>s or disabled attribute
    const perObs = new MutationObserver(function () {
      syncSelectTrigger(selectEl, trigger);
      if (activeMenuSelect === selectEl) {
        renderFloatingMenuOptions(selectEl, trigger);
      }
    });
    perObs.observe(selectEl, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'required'] });

    return trigger;
  }

  function enhanceAllSelects(root) {
    const scope = root || document;
    if (!scope.querySelectorAll) return;
    scope.querySelectorAll('select').forEach(enhanceSingleSelect);
  }

  /* =========================================================
     4. GLOBAL INPUT BINDING & OBSERVERS
     ========================================================= */

  function isDateTrigger(el) {
    return el && el.tagName === 'INPUT' && (el.type === 'date' || el.classList.contains('custom-datepicker-trigger'));
  }

  function isTimeTrigger(el) {
    return el && el.tagName === 'INPUT' && (el.type === 'time' || el.classList.contains('custom-timepicker-trigger'));
  }

  function bindInputsToCustomPickers() {
    if (globalBound) return;
    globalBound = true;

    // Suppress mobile native date/time keyboards & OS pickers
    document.addEventListener('focusin', function (e) {
      if (isDateTrigger(e.target) || isTimeTrigger(e.target)) {
        e.target.blur();
      }
    }, true);

    document.addEventListener('click', function (e) {
      if (isDateTrigger(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        openDatePicker(e.target);
        return;
      }
      if (isTimeTrigger(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        openTimePicker(e.target);
        return;
      }

      if (activeMenuSelect && floatingMenuEl) {
        if (!floatingMenuEl.contains(e.target) && (!activeMenuTrigger || !activeMenuTrigger.contains(e.target))) {
          closeFloatingSelectMenu();
        }
      }
    }, true);

    document.addEventListener('touchstart', function (e) {
      if (!activeMenuSelect || !floatingMenuEl) return;
      if (floatingMenuEl.contains(e.target) || (activeMenuTrigger && activeMenuTrigger.contains(e.target))) return;
      const pt = e.touches[0];
      touchStartPos = { x: pt.clientX, y: pt.clientY };
      touchMovedBeyondThreshold = false;
    }, { passive: true, capture: true });

    document.addEventListener('touchmove', function (e) {
      if (!touchStartPos) return;
      const pt = e.touches[0];
      if (Math.hypot(pt.clientX - touchStartPos.x, pt.clientY - touchStartPos.y) > 8) {
        touchMovedBeyondThreshold = true;
      }
    }, { passive: true, capture: true });

    document.addEventListener('touchend', function (e) {
      if (!activeMenuSelect || !floatingMenuEl) return;
      if (floatingMenuEl.contains(e.target) || (activeMenuTrigger && activeMenuTrigger.contains(e.target))) return;
      if (!touchMovedBeyondThreshold) {
        closeFloatingSelectMenu();
      }
      touchStartPos = null;
      touchMovedBeyondThreshold = false;
    }, { passive: true, capture: true });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        const trig = activeMenuTrigger;
        closePickers();
        if (trig) trig.focus();
      }
    });

    global.addEventListener('resize', function () {
      if (activeMenuSelect && activeMenuTrigger) {
        positionFloatingMenu(activeMenuTrigger);
      }
    });
  }

  function startSelectObserver() {
    if (selectObserver || !document.body) return;
    selectObserver = new MutationObserver(function (mutations) {
      mutations.forEach(function (m) {
        m.addedNodes.forEach(function (node) {
          if (node.nodeType !== 1) return;
          if (node.tagName === 'SELECT') {
            enhanceSingleSelect(node);
          } else if (node.querySelectorAll) {
            enhanceAllSelects(node);
          }
        });
      });
    });
    selectObserver.observe(document.body, { childList: true, subtree: true });
  }

  function init() {
    bindInputsToCustomPickers();
    enhanceAllSelects(document);
    startSelectObserver();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Exposed Global Hooks
  global.festosOpenDatePicker = openDatePicker;
  global.festosOpenTimePicker = openTimePicker;
  global.festosClosePickers = closePickers;
  global.festosEnhanceSelects = enhanceAllSelects;
  global.festosEnhanceSingleSelect = enhanceSingleSelect;
})(window);

(() => {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const totalSlides = slides.length;
  let currentIndex = 0;

  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const currentNumEl = document.getElementById('current-slide-num');
  const totalNumEl = document.getElementById('total-slides-num');
  const dotsContainer = document.getElementById('progress-dots');

  const btnTheme = document.getElementById('btn-theme');
  const iconSun = document.getElementById('icon-sun');
  const iconMoon = document.getElementById('icon-moon');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const btnPrint = document.getElementById('btn-print');

  const btnNotes = document.getElementById('btn-notes');
  const btnCloseNotes = document.getElementById('btn-close-notes');
  const notesDrawer = document.getElementById('notes-drawer');
  const notesTitle = document.getElementById('notes-slide-title');
  const notesContent = document.getElementById('notes-content');

  const btnOverview = document.getElementById('btn-overview');
  const btnCloseOverview = document.getElementById('btn-close-overview');
  const overviewModal = document.getElementById('overview-modal');
  const overviewGrid = document.getElementById('overview-grid');

  totalNumEl.textContent = totalSlides;

  function buildNavUI() {
    dotsContainer.innerHTML = '';
    overviewGrid.innerHTML = '';

    slides.forEach((slide, idx) => {
      const title = slide.dataset.title || `Slide ${idx + 1}`;

      const dot = document.createElement('button');
      dot.className = 'dot-btn';
      dot.title = `${idx + 1}. ${title}`;
      dot.setAttribute('aria-label', `Ke slide ${idx + 1}: ${title}`);
      dot.addEventListener('click', () => goToSlide(idx));
      dotsContainer.appendChild(dot);

      const card = document.createElement('button');
      card.className = 'overview-card';
      card.innerHTML = `
        <span class="overview-num">SLIDE ${String(idx + 1).padStart(2, '0')}</span>
        <strong>${title}</strong>
      `;
      card.addEventListener('click', () => {
        goToSlide(idx);
        toggleOverview(false);
      });
      overviewGrid.appendChild(card);
    });
  }

  function updateUI() {
    slides.forEach((slide, idx) => {
      slide.classList.remove('active', 'prev');
      if (idx === currentIndex) {
        slide.classList.add('active');
      } else if (idx < currentIndex) {
        slide.classList.add('prev');
      }
    });

    dotsContainer.querySelectorAll('.dot-btn').forEach((d, i) => {
      d.classList.toggle('active', i === currentIndex);
    });

    overviewGrid.querySelectorAll('.overview-card').forEach((c, i) => {
      c.classList.toggle('active', i === currentIndex);
    });

    currentNumEl.textContent = currentIndex + 1;
    btnPrev.disabled = currentIndex === 0;
    btnNext.disabled = currentIndex === totalSlides - 1;

    const activeSlide = slides[currentIndex];
    notesTitle.textContent = activeSlide.dataset.title || `Slide ${currentIndex + 1}`;
    notesContent.textContent = activeSlide.dataset.notes || 'Tidak ada catatan untuk slide ini.';
  }

  window.goToSlide = function (index) {
    if (index < 0 || index >= totalSlides) return;
    currentIndex = index;
    updateUI();
  };

  function nextSlide() {
    if (currentIndex < totalSlides - 1) goToSlide(currentIndex + 1);
  }

  function prevSlide() {
    if (currentIndex > 0) goToSlide(currentIndex - 1);
  }

  btnNext.addEventListener('click', nextSlide);
  btnPrev.addEventListener('click', prevSlide);

  function toggleTheme() {
    const html = document.documentElement;
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    iconSun.classList.toggle('hidden', next === 'light');
    iconMoon.classList.toggle('hidden', next === 'dark');
  }
  btnTheme.addEventListener('click', toggleTheme);

  function toggleNotes(force) {
    const isOpen = typeof force === 'boolean' ? force : !notesDrawer.classList.contains('open');
    notesDrawer.classList.toggle('open', isOpen);
    notesDrawer.setAttribute('aria-hidden', String(!isOpen));
    btnNotes.classList.toggle('active', isOpen);
  }
  btnNotes.addEventListener('click', () => toggleNotes());
  btnCloseNotes.addEventListener('click', () => toggleNotes(false));

  function toggleOverview(force) {
    const isOpen = typeof force === 'boolean' ? force : !overviewModal.classList.contains('open');
    overviewModal.classList.toggle('open', isOpen);
    overviewModal.setAttribute('aria-hidden', String(!isOpen));
    btnOverview.classList.toggle('active', isOpen);
  }
  btnOverview.addEventListener('click', () => toggleOverview());
  btnCloseOverview.addEventListener('click', () => toggleOverview(false));

  btnFullscreen.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  });
  btnPrint.addEventListener('click', () => window.print());

  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if (lightboxState.open) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepLightbox(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepLightbox(-1);
      }
      return;
    }

    switch (e.key) {
      case 'ArrowRight':
      case 'PageDown':
        e.preventDefault();
        nextSlide();
        break;
      case ' ':
        if (!overviewModal.classList.contains('open')) {
          e.preventDefault();
          nextSlide();
        }
        break;
      case 'ArrowLeft':
      case 'PageUp':
        e.preventDefault();
        prevSlide();
        break;
      case 'Home':
        e.preventDefault();
        goToSlide(0);
        break;
      case 'End':
        e.preventDefault();
        goToSlide(totalSlides - 1);
        break;
      case 'g':
      case 'G':
        toggleOverview();
        break;
      case 'n':
      case 'N':
        toggleNotes();
        break;
      case 't':
      case 'T':
        toggleTheme();
        break;
      case 'f':
      case 'F':
        btnFullscreen.click();
        break;
      case 'Escape':
        toggleOverview(false);
        toggleNotes(false);
        break;
    }
  });

  // Touch Swipe
  let touchStartX = 0;
  document.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(diff) > 55) {
      if (diff < 0) nextSlide();
      else prevSlide();
    }
  }, { passive: true });

  // SLIDE 2: Branches & Stepper
  document.querySelectorAll('.branch-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.branch-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  const stepDetails = [
    'Masa adaptasi awal (<em>onboarding</em>) untuk menyamakan standar dasar teknis, instalasi tools, serta tes logika dan UI.',
    'Pelatihan intensif mencakup struktur file Laravel, Array, JavaScript, Next.js, SCSS, Media Queries, dan Storybook.',
    'Pengerjaan 2 proyek per anggota: 1 sistem kelompok (SIM Canteen, SIM Indekost, SIM Uniform) dan 1 fitur SIM UKS.',
    'Peninjauan hasil pekerjaan proyek, evaluasi performa individu, dan finalisasi standar <em>deployment</em> CV IDS.'
  ];

  const stepDetailBox = document.getElementById('step-detail-box');
  document.querySelectorAll('#activity-stepper .tl-item').forEach((item) => {
    item.addEventListener('click', () => {
      document.querySelectorAll('#activity-stepper .tl-item').forEach((s) => s.classList.remove('active'));
      item.classList.add('active');
      const idx = Number(item.dataset.step);
      stepDetailBox.innerHTML = stepDetails[idx] || '';
    });
  });

  // SLIDE 4: Benefit Tabs
  document.querySelectorAll('#benefit-tabs .b-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.benefit;
      document.querySelectorAll('#benefit-tabs .b-tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('#benefit-panel .b-panel').forEach((panel) => {
        panel.classList.toggle('active', panel.dataset.benefitPanel === target);
      });
    });
  });

  // SLIDE 5: Attendance Table (Juli–Desember 2026, Full 100 Hari Kerja + Fullscreen Lock)
  const STORAGE_KEY = 'pkl_cv_ids_attendance_v2';
  const MONTHS = ['juli', 'agustus', 'september', 'oktober', 'november', 'desember'];

  const defaultMonthlyAttendance = [
    {
      no: 1,
      nama: 'Muhammad Zaki Huysyairi',
      months: {
        juli:      { h: 6,  s: 0, i: 0, a: 0 },
        agustus:   { h: 18, s: 1, i: 0, a: 0 },
        september: { h: 22, s: 0, i: 0, a: 0 },
        oktober:   { h: 17, s: 1, i: 0, a: 0 },
        november:  { h: 16, s: 1, i: 0, a: 0 },
        desember:  { h: 1,  s: 0, i: 0, a: 0 }
      }
    },
    {
      no: 2,
      nama: 'Muhammad Daffa Adzani',
      months: {
        juli:      { h: 10, s: 0, i: 0, a: 0 },
        agustus:   { h: 18, s: 1, i: 0, a: 0 },
        september: { h: 16, s: 6, i: 0, a: 0 },
        oktober:   { h: 16, s: 1, i: 0, a: 1 },
        november:  { h: 11, s: 5, i: 0, a: 1 },
        desember:  { h: 1,  s: 0, i: 0, a: 0 }
      }
    },
    {
      no: 3,
      nama: 'Muhamad Mulyana Julpiansyah',
      months: {
        juli:      { h: 10, s: 0, i: 0, a: 0 },
        agustus:   { h: 17, s: 1, i: 1, a: 0 },
        september: { h: 21, s: 1, i: 0, a: 0 },
        oktober:   { h: 17, s: 1, i: 0, a: 0 },
        november:  { h: 16, s: 1, i: 0, a: 0 },
        desember:  { h: 1,  s: 0, i: 0, a: 0 }
      }
    },
    {
      no: 4,
      nama: 'Muhammad Abdurrahim As-Silmi',
      months: {
        juli:      { h: 10, s: 0, i: 0, a: 0 },
        agustus:   { h: 18, s: 1, i: 0, a: 0 },
        september: { h: 22, s: 0, i: 0, a: 0 },
        oktober:   { h: 17, s: 1, i: 0, a: 0 },
        november:  { h: 17, s: 0, i: 0, a: 0 },
        desember:  { h: 1,  s: 0, i: 0, a: 0 }
      }
    },
    {
      no: 5,
      nama: 'Muhammad Danang Pradipta Kusmana',
      months: {
        juli:      { h: 9,  s: 0, i: 1, a: 0 },
        agustus:   { h: 18, s: 1, i: 0, a: 0 },
        september: { h: 20, s: 1, i: 1, a: 0 },
        oktober:   { h: 16, s: 2, i: 1, a: 0 },
        november:  { h: 15, s: 1, i: 0, a: 0 },
        desember:  { h: 1,  s: 0, i: 0, a: 0 }
      }
    },
    {
      no: 6,
      nama: 'Salman Ilyas Alfarisi',
      months: {
        juli:      { h: 9,  s: 0, i: 1, a: 0 },
        agustus:   { h: 18, s: 0, i: 1, a: 0 },
        september: { h: 20, s: 0, i: 2, a: 0 },
        oktober:   { h: 19, s: 0, i: 0, a: 0 },
        november:  { h: 15, s: 1, i: 0, a: 0 },
        desember:  { h: 1,  s: 0, i: 0, a: 0 }
      }
    }
  ];

  function cloneDefaultAttendance() {
    return JSON.parse(JSON.stringify(defaultMonthlyAttendance));
  }

  function loadAttendance() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) { /* ignore */ }
    return cloneDefaultAttendance();
  }

  let attendanceData = loadAttendance();
  let activeMonth = 'total';

  function isFullscreen() {
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function saveAttendance() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(attendanceData));
    } catch (_) { /* ignore */ }
  }

  function getRowStats(student, monthKey) {
    if (monthKey === 'total') {
      return MONTHS.reduce(
        (acc, m) => {
          const d = student.months[m];
          acc.h += d.h;
          acc.s += d.s;
          acc.i += d.i;
          acc.a += d.a;
          return acc;
        },
        { h: 0, s: 0, i: 0, a: 0 }
      );
    }
    return student.months[monthKey];
  }

  function computeKet(stats) {
    const parts = [];
    if (stats.s > 0) parts.push(`${stats.s}x Sakit`);
    if (stats.i > 0) parts.push(`${stats.i}x Izin`);
    if (stats.a > 0) parts.push(`${stats.a}x Alfa`);
    return parts.length ? parts.join(', ') : 'Hadir Penuh';
  }

  function renderAttendance() {
    const tbody = document.getElementById('attendance-tbody');
    tbody.innerHTML = '';

    const locked = isFullscreen() || activeMonth === 'total';
    document.body.classList.toggle('is-fullscreen', isFullscreen());

    attendanceData.forEach((student, idx) => {
      const stats = getRowStats(student, activeMonth);
      const totalDays = stats.h + stats.s + stats.i + stats.a;
      const pct = activeMonth === 'total'
        ? Math.max(0, 100 - (stats.s + stats.i + stats.a))
        : (totalDays > 0 ? (stats.h / totalDays) * 100 : 100);

      const pctClass = pct >= 95 ? '' : pct >= 85 ? 'warn' : 'low';
      const ket = computeKet(stats);

      const cell = (field, val, label) => {
        if (locked) {
          return `<span class="static-val">${val}</span>`;
        }
        return `<input type="number" min="0" class="cell-input" data-idx="${idx}" data-field="${field}" value="${val}" aria-label="${label} ${student.nama}">`;
      };

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${student.no}</td>
        <td><strong>${student.nama}</strong></td>
        <td class="num">${cell('h', stats.h, 'Hadir')}</td>
        <td class="num">${cell('s', stats.s, 'Sakit')}</td>
        <td class="num">${cell('i', stats.i, 'Izin')}</td>
        <td class="num">${cell('a', stats.a, 'Alfa')}</td>
        <td class="num"><span class="pct-badge ${pctClass}">${pct.toFixed(1)}%</span></td>
        <td>${ket}</td>
      `;
      tbody.appendChild(tr);
    });

    if (!locked) {
      tbody.querySelectorAll('.cell-input').forEach((input) => {
        input.addEventListener('change', (e) => {
          if (isFullscreen()) return;
          const idx = Number(e.target.dataset.idx);
          const field = e.target.dataset.field;
          const val = Math.max(0, parseInt(e.target.value, 10) || 0);
          attendanceData[idx].months[activeMonth][field] = val;
          saveAttendance();
          renderAttendance();
        });
      });
    }
  }

  document.querySelectorAll('#month-filter .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#month-filter .seg-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeMonth = btn.dataset.month;
      renderAttendance();
    });
  });

  document.getElementById('btn-reset-attendance').addEventListener('click', () => {
    if (isFullscreen()) return;
    attendanceData = cloneDefaultAttendance();
    saveAttendance();
    renderAttendance();
  });

  document.addEventListener('fullscreenchange', renderAttendance);
  document.addEventListener('webkitfullscreenchange', renderAttendance);

  // =========================================================
  // SLIDES 7-10: Stacked Photo Card Decks + Lightbox
  // =========================================================
  const PHOTO_STORAGE_KEY = 'pkl_project_photos_v1';
  const projectDecks = {
    canteen: {
      title: 'SIM Canteen',
      cards: [
        { label: 'Dashboard SIM Canteen', owner: 'Mulyana & Salman', defaultImg: 'assets/projects/canteen-1.jpg' },
        { label: 'Kebutuhan Operasional', owner: 'Mulyana & Salman', defaultImg: 'assets/projects/canteen-2.jpg' },
        { label: 'Transaksi Cash Flow', owner: 'Mulyana & Salman', defaultImg: 'assets/projects/canteen-3.jpg' }
      ]
    },
    indekost: {
      title: 'SIM Indekost',
      cards: [
        { label: 'Dashboard Operasional', owner: 'Daffa & Zaki', defaultImg: 'assets/projects/indekost-1.png' },
        { label: 'Data Penghuni', owner: 'Daffa & Zaki', defaultImg: 'assets/projects/indekost-2.jpg' },
        { label: 'Laporan Keuangan', owner: 'Daffa & Zaki', defaultImg: 'assets/projects/indekost-3.jpg' }
      ]
    },
    uniform: {
      title: 'SIM Uniform',
      cards: [
        { label: 'Data Pesanan Seragam', owner: 'Danang & Silmi', defaultImg: 'assets/projects/uniform-1.png' },
        { label: 'Pengiriman Stok', owner: 'Danang & Silmi', defaultImg: 'assets/projects/uniform-2.png' },
        { label: 'Jadwal Pengambilan & Serah Terima', owner: 'Danang & Silmi', defaultImg: 'assets/projects/uniform-3.png' }
      ]
    },
    uks: {
      title: 'SIM UKS — Pemeriksaan Kesehatan',
      cards: [
        { label: 'Fitur Tanda Vital', owner: 'Salman Ilyas Alfarisi', defaultImg: 'assets/projects/uks-tanda-vital.jpg' },
        { label: 'Fitur Tes Darah', owner: 'Muhammad Zaki Huysyairi', defaultImg: 'assets/projects/uks-tes-darah.jpg' },
        { label: 'Fitur Kebersihan Diri', owner: 'Muhamad Mulyana Julpiansyah', defaultImg: 'assets/projects/uks-kebersihan-diri.jpg' },
        { label: 'Fitur Telinga', owner: 'Muhammad Danang Pradipta Kusmana', defaultImg: 'assets/projects/uks-telinga.jpg' },
        { label: 'Fitur Kesehatan Gigi & Mulut', owner: 'Muhammad Daffa Adzani', defaultImg: 'assets/projects/uks-gigi-mulut.jpg' },
        { label: 'Fitur Mata', owner: 'Muhammad Abdurrahim As-Silmi', defaultImg: 'assets/projects/uks-mata.jpg' }
      ]
    }
  };

  function loadCustomPhotos() {
    try {
      const raw = localStorage.getItem(PHOTO_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) { /* ignore */ }
    return {};
  }

  let customPhotos = loadCustomPhotos();
  const deckActiveIndex = { canteen: 0, indekost: 0, uniform: 0, uks: 0 };

  function saveCustomPhotos() {
    try {
      localStorage.setItem(PHOTO_STORAGE_KEY, JSON.stringify(customPhotos));
    } catch (_) { /* ignore */ }
  }

  function getCardImage(projectKey, idx) {
    return customPhotos[`${projectKey}_${idx}`] || projectDecks[projectKey].cards[idx]?.defaultImg || null;
  }

  function buildPlaceholderHTML(projectTitle, card) {
    return `
      <div class="shot-placeholder">
        <div class="shot-topbar">
          <div class="shot-dots"><i></i><i></i><i></i></div>
          <span>${projectTitle} &middot; ${card.label}</span>
        </div>
        <div class="shot-wire">
          <div class="wire-bar accent"></div>
          <div class="wire-grid">
            <div class="wire-box"></div>
            <div class="wire-box"></div>
            <div class="wire-box"></div>
          </div>
          <div class="wire-bar" style="width:72%"></div>
          <div class="wire-bar" style="width:48%"></div>
        </div>
      </div>`;
  }

  function renderDeck(projectKey) {
    const mount = document.querySelector(`.deck-mount[data-project="${projectKey}"]`);
    if (!mount) return;
    const deck = projectDecks[projectKey];
    const activeIdx = deckActiveIndex[projectKey];
    const total = deck.cards.length;

    mount.innerHTML = `
      <div class="photo-deck">
        <div class="deck-stack">
          ${deck.cards.map((card, idx) => {
            const offset = (idx - activeIdx + total) % total;
            const pos = offset <= 2 ? String(offset) : 'hidden';
            const imgSrc = getCardImage(projectKey, idx);
            const media = imgSrc
              ? `<img src="${imgSrc}" alt="${deck.title} - ${card.label}" />`
              : buildPlaceholderHTML(deck.title, card);

            return `
              <div class="deck-card" data-pos="${pos}" data-card-idx="${idx}" title="Klik untuk melihat atau menggeser foto">
                <div class="deck-card-media">
                  ${media}
                </div>
                <div class="deck-card-foot">
                  <strong>${card.label}</strong>
                  <span>${idx + 1} / ${total}</span>
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>
    `;

    // Sync UKS matrix highlight if applicable
    if (projectKey === 'uks') {
      document.querySelectorAll('.uks-clickable').forEach((btn) => {
        btn.classList.toggle('active', Number(btn.dataset.uksIdx) === activeIdx);
      });
    }

    // Bind card clicks: front card opens lightbox, behind card brings to front
    mount.querySelectorAll('.deck-card').forEach((cardEl) => {
      cardEl.addEventListener('click', () => {
        const idx = Number(cardEl.dataset.cardIdx);
        if (idx === deckActiveIndex[projectKey]) {
          openLightbox(projectKey, idx);
        } else {
          deckActiveIndex[projectKey] = idx;
          renderDeck(projectKey);
        }
      });
    });
  }

  // Clickable UKS feature cells jump to that card in the UKS deck
  document.querySelectorAll('.uks-clickable').forEach((btn) => {
    btn.addEventListener('click', () => {
      deckActiveIndex.uks = Number(btn.dataset.uksIdx);
      renderDeck('uks');
    });
  });

  // Lightbox Modal Logic
  const lightboxEl = document.getElementById('photo-lightbox');
  const lightboxProjectEl = document.getElementById('lightbox-project');
  const lightboxTitleEl = document.getElementById('lightbox-title');
  const lightboxCounterEl = document.getElementById('lightbox-counter');
  const lightboxMediaEl = document.getElementById('lightbox-media');
  const lightboxState = { open: false, projectKey: 'canteen', idx: 0 };

  function renderLightbox() {
    const deck = projectDecks[lightboxState.projectKey];
    const card = deck.cards[lightboxState.idx];
    const total = deck.cards.length;
    const imgSrc = getCardImage(lightboxState.projectKey, lightboxState.idx);

    lightboxProjectEl.textContent = `${deck.title} — ${card.owner}`;
    lightboxTitleEl.textContent = card.label;
    lightboxCounterEl.textContent = `${lightboxState.idx + 1} / ${total}`;
    lightboxMediaEl.innerHTML = imgSrc
      ? `<img src="${imgSrc}" alt="${deck.title} - ${card.label}" />`
      : buildPlaceholderHTML(deck.title, card);
  }

  function openLightbox(projectKey, idx) {
    lightboxState.open = true;
    lightboxState.projectKey = projectKey;
    lightboxState.idx = idx;
    renderLightbox();
    lightboxEl.classList.add('open');
    lightboxEl.setAttribute('aria-hidden', 'false');
  }

  function closeLightbox() {
    lightboxState.open = false;
    lightboxEl.classList.remove('open');
    lightboxEl.setAttribute('aria-hidden', 'true');
  }

  function stepLightbox(delta) {
    const total = projectDecks[lightboxState.projectKey].cards.length;
    lightboxState.idx = (lightboxState.idx + delta + total) % total;
    deckActiveIndex[lightboxState.projectKey] = lightboxState.idx;
    renderDeck(lightboxState.projectKey);
    renderLightbox();
  }

  document.getElementById('btn-close-lightbox').addEventListener('click', closeLightbox);
  document.getElementById('lightbox-backdrop').addEventListener('click', closeLightbox);
  document.getElementById('lightbox-prev').addEventListener('click', () => stepLightbox(-1));
  document.getElementById('lightbox-next').addEventListener('click', () => stepLightbox(1));

  // Init
  buildNavUI();
  updateUI();
  renderAttendance();
  Object.keys(projectDecks).forEach(renderDeck);
})();

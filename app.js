/* ==========================================================================
   Rumah Rental HT (Bams Communication) - Interactive Logic
   ========================================================================== */

(function () {
  const WA_NUMBER = '6281211440722';

  // Elements
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerLinks = document.querySelectorAll('.drawer-link');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');
  const addButtons = document.querySelectorAll('.add-to-order');

  const bookingForm = document.getElementById('bookingForm');
  const customerName = document.getElementById('customerName');
  const eventDate = document.getElementById('eventDate');
  const duration = document.getElementById('duration');
  const locationSelect = document.getElementById('location');
  const crewOption = document.getElementById('crewOption');
  const unitRows = document.querySelectorAll('.unit-row');
  const waPreview = document.getElementById('waPreview');
  const copyWaBtn = document.getElementById('copyWaBtn');
  const faqItems = document.querySelectorAll('.faq-item');
  const toastEl = document.getElementById('toast');

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2400);
  }

  // Mobile Drawer
  function toggleDrawer(forceState) {
    if (!mobileDrawer || !menuToggle) return;
    const isOpen =
      typeof forceState === 'boolean'
        ? forceState
        : !mobileDrawer.classList.contains('open');

    mobileDrawer.classList.toggle('open', isOpen);
    mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', () => toggleDrawer());
  }

  drawerLinks.forEach((link) => {
    link.addEventListener('click', () => toggleDrawer(false));
  });

  // Catalog Category Filters
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      productCards.forEach((card) => {
        const match = target === 'all' || card.dataset.category === target;
        card.classList.toggle('hidden', !match);
      });
    });
  });

  // Build WhatsApp Message
  function buildWhatsAppMessage() {
    const name = customerName && customerName.value.trim() ? customerName.value.trim() : '-';
    const dateVal = eventDate && eventDate.value ? eventDate.value : 'Belum ditentukan';
    const durVal = duration ? duration.value : '1 Hari';
    const locVal = locationSelect ? locationSelect.value : 'Kota Bandung';
    const crewVal = crewOption ? crewOption.value : 'Unit Saja';

    const selectedItems = [];
    let pricedSubtotalPerDay = 0;
    let hasUnpricedItems = false;

    unitRows.forEach((row) => {
      const qtyInput = row.querySelector('.qty-input');
      const qty = parseInt(qtyInput ? qtyInput.value : '0', 10) || 0;
      if (qty > 0) {
        const unitPrice = parseInt(row.dataset.price || '0', 10) || 0;
        if (unitPrice > 0) {
          const lineTotal = qty * unitPrice;
          pricedSubtotalPerDay += lineTotal;
          selectedItems.push(`• ${row.dataset.unit}: ${qty} unit (Rp ${lineTotal.toLocaleString('id-ID')}/hari)`);
        } else {
          hasUnpricedItems = true;
          selectedItems.push(`• ${row.dataset.unit}: ${qty} unit`);
        }
      }
    });

    const itemsText =
      selectedItems.length > 0
        ? selectedItems.join('\n')
        : '• Belum memilih unit (mohon info rekomendasi)';

    const lines = [
      'Halo *Rumah Rental HT (Bams Communication)*,',
      'Saya ingin cek stok & penawaran harga sewa:',
      '',
      `*Nama / EO:* ${name}`,
      `*Tanggal Acara:* ${dateVal}`,
      `*Durasi:* ${durVal}`,
      `*Lokasi:* ${locVal}`,
      `*Opsi Crew:* ${crewVal}`,
      '',
      '*Kebutuhan Unit:*',
      itemsText,
    ];

    if (pricedSubtotalPerDay > 0) {
      const dayMatch = durVal.match(/^(\d+)\s+Hari$/);
      if (dayMatch) {
        const days = parseInt(dayMatch[1], 10);
        const totalEstimate = pricedSubtotalPerDay * days;
        lines.push('');
        lines.push(
          `*Estimasi Item Promo (${days} Hari):* Rp ${totalEstimate.toLocaleString('id-ID')}` +
            (hasUnpricedItems ? ' (+ unit lainnya)' : '')
        );
      } else {
        lines.push('');
        lines.push(
          `*Estimasi Item Promo / Hari:* Rp ${pricedSubtotalPerDay.toLocaleString('id-ID')}` +
            (hasUnpricedItems ? ' (+ unit lainnya)' : '')
        );
      }
    }

    lines.push('');
    lines.push('Mohon info ketersediaan & total estimasinya. Terima kasih!');

    return lines.join('\n');
  }

  function updatePreview() {
    if (waPreview) {
      waPreview.textContent = buildWhatsAppMessage();
    }
  }

  // Unit Steppers
  unitRows.forEach((row) => {
    const minus = row.querySelector('.qty-minus');
    const plus = row.querySelector('.qty-plus');
    const input = row.querySelector('.qty-input');

    if (minus && input) {
      minus.addEventListener('click', () => {
        const current = parseInt(input.value, 10) || 0;
        input.value = String(Math.max(0, current - 1));
        updatePreview();
      });
    }

    if (plus && input) {
      plus.addEventListener('click', () => {
        const current = parseInt(input.value, 10) || 0;
        const max = parseInt(input.max, 10) || 500;
        input.value = String(Math.min(max, current + 1));
        updatePreview();
      });
    }

    if (input) {
      input.addEventListener('input', () => {
        const val = parseInt(input.value, 10);
        if (Number.isNaN(val) || val < 0) input.value = '0';
        updatePreview();
      });
    }
  });

  [customerName, eventDate, duration, locationSelect, crewOption].forEach((el) => {
    if (el) {
      el.addEventListener('input', updatePreview);
      el.addEventListener('change', updatePreview);
    }
  });

  // Add to order from catalog cards
  addButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetUnit = btn.dataset.item;
      unitRows.forEach((row) => {
        if (row.dataset.unit === targetUnit) {
          const input = row.querySelector('.qty-input');
          const current = parseInt(input.value, 10) || 0;
          input.value = String(current + 1);
        }
      });
      updatePreview();
      showToast(`${targetUnit} ditambahkan ke pesanan`);
      const pesanSection = document.getElementById('pesan');
      if (pesanSection) {
        pesanSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // Form submit -> WhatsApp
  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = encodeURIComponent(buildWhatsAppMessage());
      window.open(`https://wa.me/${WA_NUMBER}?text=${text}`, '_blank', 'noopener,noreferrer');
    });
  }

  // Copy WhatsApp message
  if (copyWaBtn) {
    copyWaBtn.addEventListener('click', async () => {
      const text = buildWhatsAppMessage();
      try {
        await navigator.clipboard.writeText(text);
        showToast('Teks pesanan berhasil disalin!');
      } catch {
        showToast('Silakan salin teks secara manual.');
      }
    });
  }

  // FAQ Accordion
  faqItems.forEach((item) => {
    const q = item.querySelector('.faq-question');
    if (!q) return;
    q.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      faqItems.forEach((other) => {
        other.classList.remove('open');
        const btn = other.querySelector('.faq-question');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        q.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // Initial render
  updatePreview();
})();

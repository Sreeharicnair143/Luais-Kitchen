/* ============================================================
   MENU PAGE — Interactive Filtering, Dietary Badges,
   3D Tilt Hydration & WhatsApp Order Tray
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const filters = document.querySelectorAll('.menu-filter');
  const dietButtons = document.querySelectorAll('.diet-filter-btn');
  const searchInput = document.getElementById('menu-search');
  const categories = document.querySelectorAll('.menu-category');
  const filtersBar = document.getElementById('menu-filters-bar');
  const emptyState = document.getElementById('menu-empty-state');

  const orderTray = document.getElementById('order-tray');
  const orderTrayCount = document.getElementById('order-tray-count');
  const orderTrayItems = document.getElementById('order-tray-items');
  const orderTrayClear = document.getElementById('order-tray-clear');
  const orderTrayWhatsApp = document.getElementById('order-tray-whatsapp');

  const WHATSAPP_NUMBER = '919605408409';
  const cart = new Map();

  let activeCategory = 'all';
  let activeDiet = 'all';
  let searchQuery = '';

  const VEG_KEYWORDS = [
    'veg ',
    'cheese grilled',
    'pani puri',
    'bhel puri',
    'sev puri',
    'french fries',
    'strawberry',
    'mojito',
    'cold coffee',
    'lime soda',
    'arabian coffee',
    'mint lemonade',
    'kunafa',
    'brownie',
    'sundae',
  ];

  const SPECIAL_DISHES = [
    'Al Faham Full',
    'Kallumakai Chor',
    'Chicken Mandi',
    'Chicken Biryani',
    'Chicken Shawarma',
    'Loaded Fries',
    'Alfredo Pasta',
    'Kunafa',
  ];

  // ── Hydrate Menu Cards (Dietary Marks, Sheen, + Add Button) ──
  const allMenuItems = document.querySelectorAll('.menu-item');
  allMenuItems.forEach((item) => {
    const nameEl = item.querySelector('.menu-item-name');
    const priceEl = item.querySelector('.menu-item-price');
    const descEl = item.querySelector('.menu-item-desc');
    const tagsEl = item.querySelector('.menu-item-tags');
    if (!nameEl || !priceEl) return;

    const rawTitle = nameEl.childNodes[0]?.textContent?.trim() || nameEl.textContent.trim();
    const lowerTitle = rawTitle.toLowerCase();
    const priceVal = parseInt(priceEl.textContent.replace(/[^\d]/g, ''), 10) || 0;

    // Classify Veg vs Non-Veg
    const isMixed = lowerTitle.includes('loaded fries');
    const isVeg = !isMixed && VEG_KEYWORDS.some((kw) => lowerTitle.includes(kw));
    const dietType = isMixed ? 'veg-nonveg' : isVeg ? 'veg' : 'non-veg';
    const isSpecial = SPECIAL_DISHES.some((s) => rawTitle.startsWith(s));

    item.dataset.diet = dietType;
    item.dataset.special = isSpecial ? 'true' : 'false';
    item.dataset.searchText = `${rawTitle} ${descEl?.textContent || ''} ${tagsEl?.textContent || ''}`.toLowerCase();

    // Add 3D tilt class + specular sheen layer
    item.classList.add('tilt-card');
    if (!item.querySelector('.tilt-sheen')) {
      const sheen = document.createElement('div');
      sheen.className = 'tilt-sheen';
      sheen.setAttribute('aria-hidden', 'true');
      item.prepend(sheen);
    }

    // Prepend Indian-standard dietary mark
    if (!nameEl.querySelector('.diet-mark')) {
      const mark = document.createElement('span');
      mark.className = `diet-mark ${dietType}`;
      mark.title =
        dietType === 'veg'
          ? 'Vegetarian'
          : dietType === 'veg-nonveg'
          ? 'Veg / Chicken Option'
          : 'Non-Vegetarian';
      nameEl.prepend(mark);
    }

    // Add Chef's Special badge if not already badged
    if (isSpecial && !nameEl.querySelector('.badge')) {
      const chefBadge = document.createElement('span');
      chefBadge.className = 'badge chef';
      chefBadge.textContent = "★ Chef's Special";
      nameEl.appendChild(chefBadge);
    }

    // Wrap tags + add-to-order button cleanly
    if (tagsEl && !item.querySelector('.menu-item-bottom')) {
      const bottomRow = document.createElement('div');
      bottomRow.className = 'menu-item-bottom';
      tagsEl.parentNode.insertBefore(bottomRow, tagsEl);
      bottomRow.appendChild(tagsEl);

      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'btn-add-order';
      addBtn.textContent = '+ Add';
      addBtn.setAttribute('aria-label', `Add ${rawTitle} to WhatsApp order`);

      addBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const current = cart.get(rawTitle) || { name: rawTitle, price: priceVal, qty: 0 };
        current.qty += 1;
        cart.set(rawTitle, current);
        addBtn.textContent = `✓ Added (${current.qty})`;
        addBtn.classList.add('added');
        renderOrderTray();
      });

      bottomRow.appendChild(addBtn);
    }
  });

  if (typeof window.initTiltCards === 'function') {
    window.initTiltCards(document);
  }

  // ── Render WhatsApp Order Tray ──────────────────────────────
  function renderOrderTray() {
    if (!orderTray || !orderTrayCount || !orderTrayItems || !orderTrayWhatsApp) return;

    let totalQty = 0;
    let totalAmount = 0;
    const summaryParts = [];

    cart.forEach((entry) => {
      totalQty += entry.qty;
      totalAmount += entry.price * entry.qty;
      summaryParts.push(`${entry.qty}x ${entry.name} (₹${entry.price * entry.qty})`);
    });

    if (totalQty === 0) {
      orderTray.classList.remove('visible');
      return;
    }

    orderTrayCount.textContent = `${totalQty} item${totalQty > 1 ? 's' : ''} · ₹${totalAmount}`;
    orderTrayItems.textContent = summaryParts.join(', ');

    const waLines = [
      "Hello LUAI'S KITCHEN! I'd like to place an order:",
      ...summaryParts.map((s) => `• ${s}`),
      `Estimated Total: ₹${totalAmount}`,
      "(Sent from Luai's Kitchen Full Menu)",
    ];
    orderTrayWhatsApp.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waLines.join('\n'))}`;
    orderTray.classList.add('visible');
  }

  if (orderTrayClear) {
    orderTrayClear.addEventListener('click', () => {
      cart.clear();
      document.querySelectorAll('.btn-add-order').forEach((btn) => {
        btn.textContent = '+ Add';
        btn.classList.remove('added');
      });
      renderOrderTray();
    });
  }

  // ── Combined Category + Dietary + Search Filter ─────────────
  function applyFilters(shouldScrollToCategory = false) {
    let visibleCategoryCount = 0;

    categories.forEach((cat) => {
      const catMatches = activeCategory === 'all' || cat.dataset.category === activeCategory;
      if (!catMatches) {
        cat.classList.add('hidden');
        cat.classList.remove('show-filtered');
        return;
      }

      let visibleItemsInCat = 0;
      cat.querySelectorAll('.menu-item').forEach((item) => {
        const diet = item.dataset.diet || 'non-veg';
        const isSpecial = item.dataset.special === 'true';
        const text = item.dataset.searchText || '';

        const dietMatches =
          activeDiet === 'all' ||
          (activeDiet === 'special' && isSpecial) ||
          (activeDiet === 'veg' && (diet === 'veg' || diet === 'veg-nonveg')) ||
          (activeDiet === 'non-veg' && (diet === 'non-veg' || diet === 'veg-nonveg'));

        const searchMatches = !searchQuery || text.includes(searchQuery);

        if (dietMatches && searchMatches) {
          item.classList.remove('hidden-by-filter');
          visibleItemsInCat += 1;
        } else {
          item.classList.add('hidden-by-filter');
        }
      });

      if (visibleItemsInCat > 0) {
        cat.classList.remove('hidden');
        cat.style.animation = 'none';
        cat.offsetHeight;
        cat.style.animation = '';
        cat.classList.add('show-filtered');
        visibleCategoryCount += 1;
      } else {
        cat.classList.add('hidden');
        cat.classList.remove('show-filtered');
      }
    });

    if (emptyState) {
      emptyState.classList.toggle('visible', visibleCategoryCount === 0);
    }

    if (shouldScrollToCategory && activeCategory !== 'all') {
      const targetCat = document.querySelector(`.menu-category[data-category="${activeCategory}"]`);
      if (targetCat && !targetCat.classList.contains('hidden')) {
        const navHeight = document.getElementById('navbar')?.offsetHeight || 72;
        const filterHeight = filtersBar ? filtersBar.offsetHeight : 0;
        const targetPos = targetCat.getBoundingClientRect().top + window.scrollY - (navHeight + filterHeight + 16);
        window.scrollTo({ top: targetPos, behavior: 'smooth' });
      }
    }
  }

  filters.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.category || 'all';
      filters.forEach((f) => f.classList.remove('active'));
      btn.classList.add('active');
      applyFilters(true);
    });
  });

  dietButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeDiet = btn.dataset.diet || 'all';
      dietButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      applyFilters(false);
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = (e.target.value || '').trim().toLowerCase();
      applyFilters(false);
    });
  }

  // Support deep links like menu.html?category=signature
  const params = new URLSearchParams(window.location.search);
  const initialCategory = params.get('category');
  if (initialCategory) {
    const matchingFilter = document.querySelector(`.menu-filter[data-category="${initialCategory}"]`);
    if (matchingFilter) {
      activeCategory = initialCategory;
      filters.forEach((f) => f.classList.remove('active'));
      matchingFilter.classList.add('active');
      applyFilters(false);
    }
  }

  // ── Sticky Filter Bar Shadow ──────────────────────────────
  if (filtersBar) {
    window.addEventListener(
      'scroll',
      () => {
        filtersBar.classList.toggle('shadow', window.scrollY > 220);
      },
      { passive: true }
    );
  }

  // ── Horizontal drag-scroll for category pills ─────────────
  const filtersContainer = document.getElementById('menu-filters');
  if (filtersContainer) {
    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;

    filtersContainer.addEventListener('mousedown', (e) => {
      isDown = true;
      startX = e.pageX - filtersContainer.offsetLeft;
      scrollLeft = filtersContainer.scrollLeft;
    });
    filtersContainer.addEventListener('mouseleave', () => { isDown = false; });
    filtersContainer.addEventListener('mouseup', () => { isDown = false; });
    filtersContainer.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - filtersContainer.offsetLeft;
      filtersContainer.scrollLeft = scrollLeft - (x - startX) * 1.5;
    });
  }
});

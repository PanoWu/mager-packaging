// Mager Packaging — XMBMX-Style Modular Storefront Interactions
document.addEventListener('DOMContentLoaded', () => {
  // Mobile nav toggle
  const toggle = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.nav-menu');
  if (toggle && navMenu) {
    toggle.addEventListener('click', () => navMenu.classList.toggle('open'));
  }

  // Store search bar -> routes to products page with ?q=
  document.querySelectorAll('.store-search').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      const q = (input?.value || '').trim();
      const target = form.dataset.productsUrl || 'products/index.html';
      window.location.href = q ? `${target}?q=${encodeURIComponent(q)}` : target;
    });
  });

  // PART 1: XMBMX-Style Full-Bleed Auto-Rotating Hero Carousel (Bottom Circular Dots)
  const carousel = document.getElementById('mager-hero-carousel');
  if (carousel) {
    const track = carousel.querySelector('.carousel-track');
    const dots = Array.from(carousel.querySelectorAll('.carousel-dot'));
    const total = dots.length;
    let current = 0;
    let timer = null;

    const goTo = (idx) => {
      current = (idx + total) % total;
      if (track) track.style.transform = `translateX(-${current * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle('active', i === current));
    };

    const startAuto = () => {
      stopAuto();
      timer = setInterval(() => goTo(current + 1), 4500);
    };

    const stopAuto = () => {
      if (timer) clearInterval(timer);
      timer = null;
    };

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        goTo(i);
        startAuto();
      });
    });

    carousel.addEventListener('mouseenter', stopAuto);
    carousel.addEventListener('mouseleave', startAuto);

    goTo(0);
    startAuto();
  }

  // Helper: XMBMX Hairline Table-Style Product Card
  const buildXCard = (p, imgBase, quotePath) => `
    <a class="x-card" href="${quotePath}?model=${encodeURIComponent(p.id)}&product=${encodeURIComponent(p.title)}">
      <div class="x-thumb">
        <img src="${imgBase}${p.img}" alt="${p.title} - Wenzhou Mager Packaging" loading="lazy">
        <span class="x-sku-tag">${p.id}</span>
      </div>
      <div class="x-badges">
        <span class="x-fsc">FSC Certified</span>
        <span class="x-cert">ISO · SGS</span>
      </div>
      <h4 class="x-title" title="${p.title}">${p.title}</h4>
      <div class="x-price">${p.price}</div>
      <div class="x-moq">Min. Order ${p.moq}</div>
    </a>
  `;

  // Category display order (Kraft Paper Bags & Luxury Gift Boxes first, then all 5 other categories)
  const orderedSlugs = [
    'kraft-paper-bags',
    'gift-boxes',
    'cosmetic-boxes',
    'paper-boxes',
    'food-boxes',
    'white-card-paper-bags',
    'shopping-bags'
  ];

  // PART 2: SELECT CATALOGUE (All 7 Categories -> View More jumps straight to products/index.html?category=...)
  const selectCatGrid = document.getElementById('select-catalogue-grid');
  if (selectCatGrid && window.MAGER_CATEGORIES) {
    const imgBase = selectCatGrid.dataset.imgBase || 'assets/images/';
    const productsUrl = selectCatGrid.dataset.productsUrl || 'products/index.html';
    const orderedCats = orderedSlugs
      .map(slug => window.MAGER_CATEGORIES.find(c => c.slug === slug))
      .filter(Boolean);

    selectCatGrid.innerHTML = orderedCats.map(cat => `
      <a class="cat-select-card" href="${productsUrl}?category=${cat.slug}">
        <div class="cat-select-img">
          <img src="${imgBase}${cat.cover}" alt="${cat.name}" loading="lazy">
        </div>
        <span class="cat-select-badge">${cat.badge} · ${cat.count} Styles</span>
        <h3>${cat.name}</h3>
        <span class="btn btn-orange btn-sm">View More <span class="btn-arrow-circle">→</span></span>
      </a>
    `).join('');
  }

  // PART 2B: All 7 Category Showcase Blocks (Alternating Dark/Orange Split Banner + Hairline 4-Col Product Grid)
  const catShowcaseRoot = document.getElementById('all-categories-showcase');
  if (catShowcaseRoot && window.MAGER_CATEGORIES && window.MAGER_PRODUCTS) {
    const imgBase = catShowcaseRoot.dataset.imgBase || 'assets/images/';
    const quotePath = catShowcaseRoot.dataset.quotePath || 'request-a-quote/index.html';
    const productsUrl = catShowcaseRoot.dataset.productsUrl || 'products/index.html';

    const orderedCats = orderedSlugs
      .map(slug => window.MAGER_CATEGORIES.find(c => c.slug === slug))
      .filter(Boolean);

    const categoryBanners = {
      'kraft-paper-bags': 'categories/kraft-paper-bags.jpg',
      'gift-boxes': 'categories/gift-boxes.jpg',
      'cosmetic-boxes': 'categories/cosmetic-boxes.jpg',
      'paper-boxes': 'categories/paper-boxes.jpg',
      'white-card-paper-bags': 'categories/white-card-paper-bags.jpg',
      'shopping-bags': 'categories/shopping-bags.jpg'
    };

    catShowcaseRoot.innerHTML = orderedCats.map((cat, idx) => {
      const catProducts = window.MAGER_PRODUCTS.filter(p => p.category === cat.slug);
      const gridItems = catProducts.slice(0, 8);
      const customBanner = categoryBanners[cat.slug];
      const fallbackPair = catProducts.length >= 10 ? catProducts.slice(-2) : catProducts.slice(0, 2);
      const mediaHtml = customBanner
        ? `<div class="split-media single-banner"><img src="${imgBase}${customBanner}" alt="${cat.name} Lifestyle Showcase" loading="lazy"></div>`
        : `<div class="split-media">${fallbackPair.map(p => `<img src="${imgBase}${p.img}" alt="${p.title}" loading="lazy">`).join('')}</div>`;
      const theme = idx % 2 === 0 ? 'theme-dark' : 'theme-orange';
      const btnClass = idx % 2 === 0 ? 'btn-orange' : 'btn-dark';

      return `
        <div class="cat-block" id="cat-${cat.slug}">
          <div class="split-banner ${theme}">
            <div class="split-copy">
              <span class="split-eyebrow">${cat.badge} · ${cat.count} Styles Available</span>
              <h3>${cat.name}</h3>
              <p>${cat.tagline}</p>
              <div>
                <a class="btn ${btnClass} btn-sm" href="${productsUrl}?category=${cat.slug}">
                  View More <span class="btn-arrow-circle">→</span>
                </a>
              </div>
            </div>
            ${mediaHtml}
          </div>
          <div class="x-product-grid">
            ${gridItems.map(p => buildXCard(p, imgBase, quotePath)).join('')}
          </div>
        </div>
      `;
    }).join('');
  }

  // Full Interactive 7-Category Catalog Page (products/index.html & legacy category pages)
  const catalogGrid = document.getElementById('full-catalog-grid');
  if (catalogGrid && window.MAGER_CATEGORIES && window.MAGER_PRODUCTS) {
    const imgBase = catalogGrid.dataset.imgBase || '../assets/images/';
    const quotePath = catalogGrid.dataset.quotePath || '../request-a-quote/index.html';
    const sideList = document.getElementById('catalog-sidebar-list');
    const titleEl = document.getElementById('catalog-heading');
    const descEl = document.getElementById('catalog-desc');
    const countEl = document.getElementById('catalog-count');

    const params = new URLSearchParams(window.location.search);
    let activeCat = params.get('category') || catalogGrid.dataset.defaultCategory || 'all';
    let searchQuery = (params.get('q') || '').trim().toLowerCase();

    const searchInput = document.querySelector('.store-search input');
    if (searchInput && searchQuery) searchInput.value = searchQuery;

    const renderSidebar = () => {
      if (!sideList) return;
      const orderedCats = orderedSlugs
        .map(slug => window.MAGER_CATEGORIES.find(c => c.slug === slug))
        .filter(Boolean);

      const allBtn = `
        <li>
          <button class="side-cat-btn ${activeCat === 'all' ? 'active' : ''}" data-cat="all">
            All Products <span>${window.MAGER_PRODUCTS.length}</span>
          </button>
        </li>`;
      const catBtns = orderedCats.map(c => `
        <li>
          <button class="side-cat-btn ${activeCat === c.slug ? 'active' : ''}" data-cat="${c.slug}">
            ${c.name} <span>${c.count}</span>
          </button>
        </li>`).join('');
      sideList.innerHTML = allBtn + catBtns;
    };

    const renderCatalog = () => {
      let items = window.MAGER_PRODUCTS;
      const catObj = window.MAGER_CATEGORIES.find(c => c.slug === activeCat);

      if (catObj) {
        items = items.filter(p => p.category === catObj.slug);
        if (titleEl) titleEl.textContent = catObj.name;
        if (descEl) descEl.textContent = catObj.tagline;
      } else {
        if (titleEl) titleEl.textContent = searchQuery ? `Search Results for "${searchQuery}"` : 'All Packaging Products';
        if (descEl) descEl.textContent = 'Browse all 7 custom packaging categories from Wenzhou MAGER Packaging Co., Ltd.';
      }

      if (searchQuery) {
        items = items.filter(p =>
          p.title.toLowerCase().includes(searchQuery) ||
          p.id.toLowerCase().includes(searchQuery) ||
          p.category.toLowerCase().includes(searchQuery)
        );
      }

      if (countEl) countEl.textContent = `Showing ${items.length} products`;

      catalogGrid.innerHTML = items.length
        ? items.map(p => buildXCard(p, imgBase, quotePath)).join('')
        : `<div style="grid-column:1/-1;padding:40px;text-align:center;background:#fff;">No matching products found. <a href="index.html" style="color:var(--orange);font-weight:700;">View all products →</a></div>`;
    };

    renderSidebar();
    renderCatalog();

    if (sideList) {
      sideList.addEventListener('click', (e) => {
        const btn = e.target.closest('.side-cat-btn');
        if (!btn) return;
        activeCat = btn.dataset.cat;
        searchQuery = '';
        if (searchInput) searchInput.value = '';
        const newUrl = activeCat === 'all' ? 'index.html' : `index.html?category=${activeCat}`;
        window.history.replaceState({}, '', newUrl);
        renderSidebar();
        renderCatalog();
        window.scrollTo({ top: 180, behavior: 'smooth' });
      });
    }
  }

  // Web3Forms Inquiry Submission (sends to wuliankun@gmail.com)
  const quoteForm = document.getElementById('mager-quote-form');
  if (quoteForm) {
    const params = new URLSearchParams(window.location.search);
    const model = params.get('model');
    const product = params.get('product');
    const detailsField = quoteForm.querySelector('#quote-details');
    const typeField = quoteForm.querySelector('#quote-type');
    const modelInput = quoteForm.querySelector('#quote-model-hidden');
    const previewBox = document.getElementById('selected-product-preview');

    // Show selected product thumbnail & specs on Request a Quote page
    if (model && previewBox && window.MAGER_PRODUCTS) {
      const matched = window.MAGER_PRODUCTS.find(p => p.id === model);
      if (matched) {
        const imgBase = previewBox.dataset.imgBase || '../assets/images/';
        previewBox.innerHTML = `
          <div class="selected-product-thumb">
            <img src="${imgBase}${matched.img}" alt="${matched.title}">
          </div>
          <div class="selected-product-info">
            <span class="selected-product-label">Selected Product for Inquiry</span>
            <h3>${matched.title}</h3>
            <div class="selected-product-meta">
              <span>Model: <strong>${matched.id}</strong></span>
              <span>Ref. Price: <strong>${matched.price}</strong></span>
              <span>MOQ: <strong>${matched.moq}</strong></span>
            </div>
          </div>
        `;
        previewBox.classList.add('visible');
      }
    }

    if (model && modelInput) {
      modelInput.value = model;
    }
    if (model && detailsField) {
      detailsField.value = `Interested in Model ${model}: ${product || ''}\nPlease quote based on the specifications above.`;
    }
    if (product && typeField) {
      const lower = product.toLowerCase();
      if (lower.includes('kraft') && lower.includes('bag')) typeField.value = 'Kraft Paper Bags';
      else if (lower.includes('bag')) typeField.value = 'White Card / Shopping Paper Bags';
      else if (lower.includes('cosmetic') || lower.includes('skincare') || lower.includes('perfume')) typeField.value = 'Cosmetic & Daily Packaging Boxes';
      else if (lower.includes('food') || lower.includes('tea') || lower.includes('coffee') || lower.includes('chocolate')) typeField.value = 'Food Outer Packaging Boxes';
      else typeField.value = 'Luxury Gift Boxes';
    }

    quoteForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const notice = quoteForm.querySelector('.form-notice');
      const submitBtn = quoteForm.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.textContent : 'Submit';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }
      if (notice) notice.style.display = 'none';

      try {
        const formData = new FormData(quoteForm);
        const payload = Object.fromEntries(formData.entries());
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (notice) {
          notice.style.display = 'block';
          if (res.ok && data.success) {
            notice.style.background = '#EAF4EE';
            notice.style.color = '#1B4D33';
            notice.innerHTML = '<strong>Thank you!</strong> Your quote request has been sent. Our export team will reply to your email within 12 hours.';
            quoteForm.reset();
          } else {
            notice.style.background = '#FDF2F2';
            notice.style.color = '#9B1C1C';
            notice.innerHTML = '<strong>Submission failed.</strong> Please try again or email us directly at <a href="mailto:wuliankun@gmail.com" style="text-decoration:underline;">wuliankun@gmail.com</a>.';
          }
        }
      } catch (err) {
        if (notice) {
          notice.style.display = 'block';
          notice.style.background = '#FDF2F2';
          notice.style.color = '#9B1C1C';
          notice.innerHTML = '<strong>Network error.</strong> Please email us directly at <a href="mailto:wuliankun@gmail.com" style="text-decoration:underline;">wuliankun@gmail.com</a>.';
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      }
    });
  }
});

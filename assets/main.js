// Mager Packaging Storefront Interactions & Dynamic 7-Category Catalog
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

  // Helper: render a Sencai-style product card
  const buildCard = (p, imgBase, quotePath) => `
    <article class="p-card">
      <div class="p-thumb">
        <span class="p-cert-strip">ISO · FSC · SGS</span>
        <span class="p-sku">${p.id}</span>
        <img src="${imgBase}${p.img}" alt="${p.title} - Wenzhou Mager Packaging" loading="lazy">
      </div>
      <div class="p-body">
        <h3 class="p-title" title="${p.title}">${p.title}</h3>
        <div class="p-price-row">
          <span class="p-price">${p.price}</span>
          <span class="p-moq">MOQ ${p.moq}</span>
        </div>
        <div class="p-cta-row">
          <a class="p-view-more" href="${quotePath}?model=${encodeURIComponent(p.id)}&product=${encodeURIComponent(p.title)}">VIEW MORE</a>
          <a class="p-quote-icon" title="Request Quote" href="${quotePath}?model=${encodeURIComponent(p.id)}&product=${encodeURIComponent(p.title)}">→</a>
        </div>
      </div>
    </article>
  `;

  // 1. Render New Arrivals / Featured strip on Homepage
  const featuredEl = document.getElementById('featured-arrivals-grid');
  if (featuredEl && window.MAGER_PRODUCTS) {
    const imgBase = featuredEl.dataset.imgBase || 'assets/images/';
    const quotePath = featuredEl.dataset.quotePath || 'request-a-quote/index.html';
    const picks = ['MG-KB01', 'MG-GB01', 'MG-CB01', 'MG-WB01'];
    const items = picks.map(id => window.MAGER_PRODUCTS.find(p => p.id === id)).filter(Boolean);
    featuredEl.innerHTML = items.map(p => buildCard(p, imgBase, quotePath)).join('');
  }

  // 2. Render all 7 Sencai-style Category Showcase + Product Grid blocks on Homepage
  const sectionsRoot = document.getElementById('home-category-sections');
  if (sectionsRoot && window.MAGER_CATEGORIES && window.MAGER_PRODUCTS) {
    const imgBase = sectionsRoot.dataset.imgBase || 'assets/images/';
    const quotePath = sectionsRoot.dataset.quotePath || 'request-a-quote/index.html';
    const productsUrl = sectionsRoot.dataset.productsUrl || 'products/index.html';

    // Order: Kraft Paper Bags (Main) & Luxury Gift Boxes first, then all remaining 5 categories
    const orderedSlugs = [
      'kraft-paper-bags',
      'gift-boxes',
      'cosmetic-boxes',
      'paper-boxes',
      'food-boxes',
      'white-card-paper-bags',
      'shopping-bags'
    ];
    const orderedCats = orderedSlugs
      .map(slug => window.MAGER_CATEGORIES.find(c => c.slug === slug))
      .filter(Boolean);

    sectionsRoot.innerHTML = orderedCats.map(cat => {
      const catProducts = window.MAGER_PRODUCTS.filter(p => p.category === cat.slug);
      const bannerImgs = catProducts.slice(0, 3);
      const previewItems = catProducts.slice(0, 4);
      return `
        <section class="cat-section" id="cat-${cat.slug}">
          <div class="container">
            <div class="cat-banner">
              <div class="cat-banner-bg">
                ${bannerImgs.map(p => `<img src="${imgBase}${p.img}" alt="${cat.name}" loading="lazy">`).join('')}
              </div>
              <div class="cat-banner-overlay">
                <div class="glass-card">
                  <span class="glass-eyebrow">${cat.badge} · ${cat.count} Styles</span>
                  <h2>${cat.name}</h2>
                  <div class="accent-bar"></div>
                  <p>${cat.tagline}</p>
                  <a class="btn btn-crimson btn-sm" href="${productsUrl}?category=${cat.slug}">VIEW ALL ${cat.count} STYLES →</a>
                </div>
              </div>
            </div>
            <div class="product-grid-4">
              ${previewItems.map(p => buildCard(p, imgBase, quotePath)).join('')}
            </div>
          </div>
        </section>
      `;
    }).join('');
  }

  // 3. Full Interactive 7-Category Catalog Page (products/index.html)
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
      const allBtn = `
        <li>
          <button class="side-cat-btn ${activeCat === 'all' ? 'active' : ''}" data-cat="all">
            All Products <span>${window.MAGER_PRODUCTS.length}</span>
          </button>
        </li>`;
      const catBtns = window.MAGER_CATEGORIES.map(c => `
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
        if (descEl) descEl.textContent = 'Browse all 7 custom packaging categories from Wenzhou MAGER Packaging Co., Ltd. — Luxury Gift Boxes, Paper Boxes, Cosmetic & Food Outer Boxes, Kraft & Art Paper Bags.';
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
        ? items.map(p => buildCard(p, imgBase, quotePath)).join('')
        : `<div style="grid-column:1/-1;padding:40px;text-align:center;background:#fff;border-radius:12px;border:1px solid var(--border);">No matching products found. <a href="index.html" style="color:var(--crimson);font-weight:700;">View all products →</a></div>`;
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

  // 4. Web3Forms Inquiry Submission (sends to wuliankun@gmail.com)
  const quoteForm = document.getElementById('mager-quote-form');
  if (quoteForm) {
    const params = new URLSearchParams(window.location.search);
    const model = params.get('model');
    const product = params.get('product');
    const detailsField = quoteForm.querySelector('#quote-details');
    const typeField = quoteForm.querySelector('#quote-type');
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

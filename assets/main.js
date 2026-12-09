// Shared interactions for Mager Packaging
document.addEventListener('DOMContentLoaded', () => {
  // Mobile nav toggle
  const toggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  // Render product cards if a container exists
  const grids = document.querySelectorAll('[data-product-grid]');
  grids.forEach(grid => {
    const category = grid.dataset.category || 'all';
    const limit = parseInt(grid.dataset.limit || '0', 10);
    const quotePath = grid.dataset.quotePath || '/request-a-quote/';

    const render = (sub = 'all') => {
      let items = (window.MAGER_PRODUCTS || []).filter(p => {
        if (category !== 'all' && p.category !== category) return false;
        if (sub !== 'all' && p.subcategory !== sub) return false;
        return true;
      });
      if (limit > 0) items = items.slice(0, limit);

      grid.innerHTML = items.map(p => `
        <article class="product-card" data-sub="${p.subcategory}">
          <div class="product-thumb">
            <span class="product-badge">${p.badge}</span>
            <img src="${p.imgHigh}"
                 alt="${p.title} - Mager Packaging"
                 loading="lazy"
                 onerror="if(this.src!=='${p.imgFallback}'){this.src='${p.imgFallback}';}">
          </div>
          <div class="product-info">
            <div class="product-meta">
              <span>Model: ${p.id}</span>
              <span>MOQ: ${p.moq}</span>
            </div>
            <h3 class="product-title">${p.title}</h3>
            <p class="product-specs">${p.specs}</p>
            <div class="product-footer">
              <div class="product-price">
                ${p.price}
                <small>FOB / DDP Available</small>
              </div>
              <a class="btn btn-primary btn-sm" href="${quotePath}?model=${encodeURIComponent(p.id)}&product=${encodeURIComponent(p.title)}">Get Quote</a>
            </div>
          </div>
        </article>
      `).join('');
    };

    render('all');

    // Bind filter buttons if present
    const filterContainer = grid.closest('section')?.querySelector('.filter-bar');
    if (filterContainer) {
      filterContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.filter-btn');
        if (!btn) return;
        filterContainer.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        render(btn.dataset.filter || 'all');
      });
    }
  });

  // Prefill quote form from URL query params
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
      if (lower.includes('bag')) typeField.value = 'Custom Paper Bag';
      else if (lower.includes('box') || lower.includes('carton')) typeField.value = 'Custom Gift Box';
    }

    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const notice = quoteForm.querySelector('.form-notice');
      if (notice) {
        notice.style.display = 'block';
        notice.innerHTML = '<strong>Thank you!</strong> Your quote request has been prepared. Connect this form to Formspree, Netlify Forms, or your WordPress/SMTP endpoint to receive inquiries directly in your inbox.';
      }
      quoteForm.reset();
    });
  }
});

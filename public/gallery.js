const grid = document.getElementById('grid');
const emptyMsg = document.getElementById('empty');

async function loadPins() {
  const res = await fetch('/api/pins');
  const pins = await res.json();
  grid.innerHTML = '';

  emptyMsg.hidden = pins.length !== 0;

  const sizer = document.createElement('div');
  sizer.className = 'grid-sizer';
  grid.appendChild(sizer);

  pins.forEach((pin) => grid.appendChild(renderCard(pin)));

  imagesLoaded(grid, () => {
    new Masonry(grid, {
      itemSelector: '.card',
      columnWidth: '.grid-sizer',
      percentPosition: true,
      gutter: 16,
    });
  });
}

function renderCard(pin) {
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = `
    <img src="/images/${pin.filename}" alt="${escapeHtml(pin.title)}">
    <div class="card-body">
      <h3>${escapeHtml(pin.title) || 'Untitled'}</h3>
      ${pin.description ? `<p>${escapeHtml(pin.description)}</p>` : ''}
      ${pin.link ? `<a href="${escapeAttr(pin.link)}" target="_blank" rel="noopener">View original</a>` : ''}
      <button data-id="${pin.id}" class="delete-btn">Remove</button>
    </div>
  `;
  card.querySelector('.delete-btn').addEventListener('click', async () => {
    await fetch(`/api/pin/${pin.id}`, { method: 'DELETE' });
    loadPins();
  });
  return card;
}

function escapeHtml(str = '') {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function escapeAttr(str = '') {
  return escapeHtml(str).replace(/"/g, '&quot;');
}

document.getElementById('bookmarklet-link').href =
  `javascript:(function(){var d=document,s=d.createElement('script');s.src='${window.location.origin}/bookmarklet/pin.js?'+Date.now();d.body.appendChild(s);})()`;

loadPins();

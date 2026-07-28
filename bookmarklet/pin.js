(function () {
  if (window.__moodyPinsActive) return;
  window.__moodyPinsActive = true;

  const SERVER = new URL(document.currentScript.src).origin;

  const style = document.createElement('style');
  style.textContent = `
    .moodypins-btn {
      position: absolute;
      z-index: 2147483000;
      background: #d3315c;
      color: #fff;
      border: none;
      border-radius: 20px;
      padding: 6px 14px;
      font: 600 13px system-ui, sans-serif;
      cursor: pointer;
      box-shadow: 0 2px 6px rgba(0,0,0,.35);
    }
    .moodypins-btn:hover { background: #b8264c; }
    .moodypins-toast {
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: #222;
      color: #fff;
      padding: 10px 16px;
      border-radius: 8px;
      font: 14px system-ui, sans-serif;
      z-index: 2147483000;
      opacity: 0;
      transition: opacity .3s;
    }
  `;
  document.head.appendChild(style);

  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'moodypins-toast';
    t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(() => (t.style.opacity = '1'));
    setTimeout(() => {
      t.style.opacity = '0';
      setTimeout(() => t.remove(), 300);
    }, 2500);
  }

  async function pinImage(img) {
    const title = window.prompt('Title for this pin?', img.alt || document.title || '');
    if (title === null) return;
    const description = window.prompt('Description (optional)?', '') || '';

    const src = img.currentSrc || img.src;
    try {
      const res = await fetch(SERVER + '/api/pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ src, title, description, link: location.href }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to pin');
      toast('Pinned! 📌');
    } catch (err) {
      toast('Pin failed: ' + err.message);
    }
  }

  const images = Array.from(document.images).filter(
    (img) => img.offsetWidth > 80 && img.offsetHeight > 80
  );

  images.forEach((img) => {
    const btn = document.createElement('button');
    btn.className = 'moodypins-btn';
    btn.textContent = '📌 Pin';
    btn.style.display = 'none';

    function place() {
      const rect = img.getBoundingClientRect();
      btn.style.top = window.scrollY + rect.top + 10 + 'px';
      btn.style.left = window.scrollX + rect.left + 10 + 'px';
    }

    img.addEventListener('mouseenter', () => {
      place();
      btn.style.display = 'block';
    });
    img.addEventListener('mouseleave', () => {
      setTimeout(() => {
        if (!btn.matches(':hover')) btn.style.display = 'none';
      }, 150);
    });
    btn.addEventListener('mouseleave', () => (btn.style.display = 'none'));
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      pinImage(img);
    });

    document.body.appendChild(btn);
  });

  toast(`MoodyPins ready — found ${images.length} image(s)`);
})();

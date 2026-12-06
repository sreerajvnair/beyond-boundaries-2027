// Highlight the menu item for the section in view
const links = [...document.querySelectorAll('.nav a')];
const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => io.observe(s));
}

// Back-to-top button
const toTop = document.querySelector('.to-top');
addEventListener('scroll', () => toTop.classList.toggle('show', scrollY > 600), { passive: true });

// Venue map
if (window.L && document.getElementById('map')) {
  const gim = [15.5698374, 74.0271058]; // Goa Institute of Management, Poriem, Sattari (OpenStreetMap)
  const places = [
    { name: 'Old Goa',  ll: [15.5009, 73.9116], km: 18, pickup: true,  dir: 'bottom', t: .55 },
    { name: 'Mapusa',   ll: [15.5937, 73.8087], km: 30, pickup: true,  dir: 'top', t: .45 },
    { name: 'Panjim',   ll: [15.4989, 73.8278], km: 31, pickup: true,  dir: 'left', t: .22 },
    { name: 'Madgaon',  ll: [15.2832, 73.9862], km: 46, pickup: false, dir: 'bottom', t: .5 }
  ];
  const narrow = document.getElementById('map').clientWidth < 560;
  const map = L.map('map', { scrollWheelZoom: false });
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18, attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  const dot = (c, r) => ({ radius: r, color: '#fff', weight: 2, fillColor: c, fillOpacity: 1 });
  places.forEach(p => {
    L.polyline([p.ll, gim], { color: p.pickup ? '#a11834' : '#0f66ab', weight: 3, opacity: .8, dashArray: p.pickup ? null : '6 8' }).addTo(map);
    // distance badge placed along each line (t = share of the way from the town to GIM)
    const mid = [p.ll[0] + (gim[0] - p.ll[0]) * p.t, p.ll[1] + (gim[1] - p.ll[1]) * p.t];
    L.tooltip({ permanent: true, direction: 'center', className: 'km' }).setLatLng(mid).setContent(p.km + ' km').addTo(map);
    L.circleMarker(p.ll, dot(p.pickup ? '#a11834' : '#0f66ab', 8)).addTo(map)
      .bindTooltip(p.name + (p.pickup && !narrow ? ' (transport)' : ''), {
        permanent: true, direction: narrow && p.dir === 'left' ? 'bottom' : p.dir, className: 'lbl',
        offset: p.dir === 'left' && !narrow ? [-8, 0] : p.dir === 'top' ? [0, -8] : [0, 8]
      });
  });
  L.circleMarker(gim, dot('#a11834', 13)).addTo(map)
    .bindTooltip(narrow ? 'GIM (venue)' : 'GIM · Conference venue', { permanent: true, direction: narrow ? 'top' : 'right', className: 'lbl venue-lbl', offset: narrow ? [0, -12] : [12, 0] })
    .bindPopup('<b>Goa Institute of Management</b><br>Poriem, Sattari, Goa 403505');

  const legend = L.control({ position: narrow ? 'bottomright' : 'bottomleft' });
  legend.onAdd = () => {
    const d = L.DomUtil.create('div', 'legend');
    d.innerHTML = '<span class="k a"></span>Conference transport pick-up<br><span class="k b"></span>Madgaon';
    return d;
  };
  if (!narrow) legend.addTo(map); // on phones the labels and table below carry this information

  map.fitBounds(L.latLngBounds([gim, ...places.map(p => p.ll)]), { padding: narrow ? [30, 30] : [40, 40] });
  map.once('click', () => map.scrollWheelZoom.enable());
}

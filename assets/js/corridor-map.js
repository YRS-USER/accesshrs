/* Animated map for About > Global Business & Talent Corridors.
   Country shapes: world-atlas (Natural Earth). Pins use real longitude / latitude. */
(function () {
  var box = document.getElementById('corridorMap');
  if (!box) return;
  if (!window.d3 || !window.topojson) { box.hidden = true; return; }

  var HQ = [80.27, 13.08]; // Chennai
  // at: [longitude, latitude]; label: [x offset, y offset, text anchor]
  var PLACES = [
    { name: 'India (HQ)', at: HQ, label: [-11, 4, 'end'], hq: true },
    { name: 'United Arab Emirates', short: 'UAE', at: [55.27, 25.2], label: [0, 21, 'middle'] },
    { name: 'Egypt', at: [31.24, 30.04], label: [-9, 4, 'end'] },
    { name: 'Sudan', at: [32.53, 15.5], label: [-9, 4, 'end'] },
    { name: 'Lebanon', at: [35.5, 33.89], label: [6, -10, 'start'] },
    { name: 'Philippines', at: [120.98, 14.6], label: [0, -13, 'middle'] },
    { name: 'Nepal', at: [85.32, 27.72], label: [0, -13, 'middle'] },
    { name: 'Sri Lanka', at: [79.86, 6.93], label: [8, 16, 'start'] },
    { name: 'CIS Countries', at: [66.9, 52], label: [0, -13, 'middle'] }
  ];
  var SERVED = ['India', 'United Arab Emirates', 'Egypt', 'Sudan', 'Lebanon', 'Philippines', 'Nepal', 'Sri Lanka'];
  var CIS = ['Russia', 'Belarus', 'Kazakhstan', 'Uzbekistan', 'Kyrgyzstan', 'Tajikistan', 'Armenia', 'Azerbaijan'];
  var NS = 'http://www.w3.org/2000/svg';
  var countries = null;
  var drawnWidth = 0;

  function add(parent, tag, attrs, text) {
    var el = document.createElementNS(NS, tag);
    for (var key in attrs) el.setAttribute(key, attrs[key]);
    if (text) el.textContent = text;
    parent.appendChild(el);
    return el;
  }

  function draw() {
    var width = Math.round(box.clientWidth);
    if (!countries || !width || width === drawnWidth) return;
    drawnWidth = width;

    var narrow = width < 600;
    var height = Math.round(width * (narrow ? 0.9 : 0.52));
    var view = narrow ? [[18, 2], [128, 60]] : [[20, 2], [130, 60]];
    var projection = d3.geoMercator()
      .fitExtent([[8, 18], [width - 8, height - 8]], { type: 'MultiPoint', coordinates: view })
      .clipExtent([[0, 0], [width, height]]);
    var path = d3.geoPath(projection);

    box.textContent = '';
    var svg = add(box, 'svg', { viewBox: '0 0 ' + width + ' ' + height, 'aria-hidden': 'true' });

    countries.forEach(function (country) {
      var name = country.properties.name;
      var kind = SERVED.indexOf(name) > -1 ? ' is-served' : CIS.indexOf(name) > -1 ? ' is-cis' : '';
      add(svg, 'path', { d: path(country) || '', 'class': 'map-land' + kind });
    });

    var home = projection(HQ);
    var order = 0;
    PLACES.forEach(function (place) {
      if (place.hq) return;
      var end = projection(place.at);
      var length = Math.hypot(end[0] - home[0], end[1] - home[1]);
      var arc = add(svg, 'path', {
        d: 'M' + home + ' Q' + (home[0] + end[0]) / 2 + ',' + ((home[1] + end[1]) / 2 - length * 0.22) + ' ' + end,
        'class': 'map-arc', pathLength: 1
      });
      arc.style.animationDelay = (order++ * 0.3) + 's';
    });

    PLACES.forEach(function (place) {
      var point = projection(place.at);
      if (place.hq) add(svg, 'circle', { cx: point[0], cy: point[1], r: 6, 'class': 'map-pulse' });
      add(svg, 'circle', { cx: point[0], cy: point[1], r: place.hq ? 6 : 4.5, 'class': 'map-pin' });
      add(svg, 'text', {
        x: point[0] + place.label[0], y: point[1] + place.label[1],
        'text-anchor': place.label[2], 'class': 'map-label'
      }, narrow && place.short ? place.short : place.name);
    });
  }

  fetch('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json')
    .then(function (response) {
      if (!response.ok) throw new Error(response.status);
      return response.json();
    })
    .then(function (world) {
      countries = topojson.feature(world, world.objects.countries).features;
      draw();
      if (window.ResizeObserver) new ResizeObserver(draw).observe(box);
      if (!window.IntersectionObserver) { box.classList.add('is-playing'); return; }
      new IntersectionObserver(function (entries, observer) {
        if (entries[0].isIntersecting) { box.classList.add('is-playing'); observer.disconnect(); }
      }, { threshold: 0.3 }).observe(box);
    })
    .catch(function () { box.hidden = true; });
})();

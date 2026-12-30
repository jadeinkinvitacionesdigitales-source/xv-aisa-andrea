(function () {
  var TELEFONO = '50768103946';
  var sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };

  // ---------- Aparición suave ----------
  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    var ojo = new IntersectionObserver(function (lista) {
      lista.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visto'); ojo.unobserve(e.target); }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.ver').forEach(function (el) { ojo.observe(el); });
  }

  // ---------- Portada (con ?abierta se salta) ----------
  function entrar() { $('sobre').classList.add('fuera'); document.body.classList.remove('cerrado'); }
  $('abrir').addEventListener('click', entrar);
  if (new URLSearchParams(location.search).has('abierta')) entrar();

  // ---------- Flores fucsias que caen ----------
  var lienzo = $('petalos'), ctx = lienzo.getContext('2d');
  function medir() { lienzo.width = window.innerWidth; lienzo.height = window.innerHeight; }
  medir();
  window.addEventListener('resize', medir);
  var flores = [];
  var fotos = document.querySelectorAll('.pantalla, #qrDrive'); // tampoco sobre el QR, para que se pueda escanear
  for (var k = 0; k < 6; k++) {
    flores.push({ x: Math.random(), y: Math.random(), t: 8 + Math.random() * 7, v: 0.0006 + Math.random() * 0.0009, f: Math.random() * 6.3 });
  }
  // Flores y pétalos amarillos de guayacán
  var guayacanes = [];
  for (var n = 0; n < 18; n++) {
    guayacanes.push({ x: Math.random(), y: Math.random(), t: 9 + Math.random() * 8, v: 0.0008 + Math.random() * 0.0012, f: Math.random() * 6.3, entera: n % 3 === 0 });
  }
  function petalo(t) {
    var g = ctx.createLinearGradient(0, 0, 0, -t * 1.4);
    g.addColorStop(0, '#f29a00'); g.addColorStop(0.55, '#ffc400'); g.addColorStop(1, '#ffe14d');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-t * 0.35, -t * 0.4, -t * 1.05, -t * 0.8, -t * 0.6, -t * 1.25);
    ctx.quadraticCurveTo(-t * 0.3, -t * 1.05, 0, -t * 1.35);
    ctx.quadraticCurveTo(t * 0.3, -t * 1.05, t * 0.6, -t * 1.25);
    ctx.bezierCurveTo(t * 1.05, -t * 0.8, t * 0.35, -t * 0.4, 0, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(196,80,20,.55)'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -t * 0.75); ctx.stroke();
  }
  function guayacan(t) {
    for (var i = 0; i < 5; i++) { petalo(t); ctx.rotate(Math.PI * 2 / 5); }
    ctx.fillStyle = '#c8641a';
    ctx.beginPath(); ctx.arc(0, 0, t * 0.18, 0, 6.3); ctx.fill();
  }
  function flor(t) {
    ctx.fillStyle = 'rgba(214,20,122,.82)';
    for (var i = 0; i < 5; i++) {
      ctx.rotate(Math.PI * 2 / 5);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-t * 0.9, -t * 0.5, -t * 0.6, -t * 1.35, 0, -t);
      ctx.bezierCurveTo(t * 0.6, -t * 1.35, t * 0.9, -t * 0.5, 0, 0);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.arc(0, 0, t * 0.22, 0, 6.3); ctx.fill();
  }
  var chispas = [];
  function estallar(x, y, n, fuerza) {
    if (sinMovimiento) return;
    for (var i = 0; i < n && chispas.length < 120; i++) {
      var a = Math.random() * 6.3, v = 1 + Math.random() * fuerza;
      chispas.push({ x: x, y: y, dx: Math.cos(a) * v, dy: Math.sin(a) * v - 2.5, t: 5 + Math.random() * 7, f: Math.random() * 6.3, vida: 1, amarilla: i % 2 === 0 });
    }
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('a,button,input,textarea,label,canvas,form,.pantalla')) return;
    estallar(e.clientX, e.clientY, 7, 3);
  });
  function pintar(ahora) {
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    flores.forEach(function (p) {
      p.y += p.v; if (p.y > 1.05) { p.y = -0.05; p.x = Math.random(); }
      ctx.save();
      ctx.translate(p.x * lienzo.width + Math.sin(ahora / 900 + p.f) * 24, p.y * lienzo.height);
      ctx.rotate(ahora / 1800 + p.f);
      flor(p.t);
      ctx.restore();
    });
    guayacanes.forEach(function (p) {
      p.y += p.v; if (p.y > 1.05) { p.y = -0.05; p.x = Math.random(); }
      ctx.save();
      ctx.translate(p.x * lienzo.width + Math.sin(ahora / 700 + p.f) * 34, p.y * lienzo.height);
      ctx.rotate(Math.sin(ahora / 900 + p.f) * 1.2 + p.f);
      ctx.scale(0.35 + 0.65 * Math.abs(Math.cos(ahora / 520 + p.f)), 1);
      if (p.entera) guayacan(p.t); else petalo(p.t * 1.1);
      ctx.restore();
    });
    // Flores que saltan donde se toca
    chispas = chispas.filter(function (p) { return p.vida > 0; });
    chispas.forEach(function (p) {
      p.x += p.dx; p.y += p.dy; p.dy += 0.18; p.vida -= 0.018;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.vida * 1.6));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.f + p.vida * 4);
      if (p.amarilla) guayacan(p.t); else flor(p.t);
      ctx.restore();
    });
    // Sus fotos quedan limpias: ninguna flor pasa por encima
    fotos.forEach(function (el) {
      var r = el.getBoundingClientRect();
      ctx.clearRect(r.left, r.top, r.width, r.height);
    });
    requestAnimationFrame(pintar);
  }
  if (!sinMovimiento) requestAnimationFrame(pintar);

  // ---------- Cuenta regresiva (hora de Panamá) ----------
  var cuenta = $('cuenta'), fin = new Date(cuenta.dataset.fecha).getTime();
  function actualizar() {
    var s = Math.max(0, Math.floor((fin - Date.now()) / 1000));
    var v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
    Object.keys(v).forEach(function (u) {
      cuenta.querySelector('[data-u="' + u + '"]').textContent = u === 'd' ? v[u] : String(v[u]).padStart(2, '0');
    });
  }
  actualizar();
  setInterval(actualizar, 1000);

  // ---------- Raspa y descubre la fecha ----------
  var raspa = $('raspa'), rx = raspa.getContext('2d'), raspando = false, trazos = 0, descubierta = false;
  function cubrir() {
    if (descubierta || !raspa.offsetWidth) return;
    raspa.width = raspa.offsetWidth; raspa.height = raspa.offsetHeight;
    var g = rx.createLinearGradient(0, 0, raspa.width, raspa.height);
    g.addColorStop(0, '#b8862a'); g.addColorStop(0.5, '#f3d57e'); g.addColorStop(1, '#b8862a');
    rx.globalCompositeOperation = 'source-over';
    rx.fillStyle = g; rx.fillRect(0, 0, raspa.width, raspa.height);
    rx.fillStyle = '#4a0a14'; rx.textAlign = 'center';
    rx.font = '600 24px "Playfair Display", Georgia, serif';
    rx.fillText('Raspa aquí', raspa.width / 2, raspa.height / 2 + 8);
  }
  function descubrir() {
    if (descubierta) return;
    descubierta = true;
    raspa.classList.add('listo');
    $('raspa-pista').textContent = '¡Anótala en tu calendario!';
    $('revelar').hidden = true;
    var r = raspa.getBoundingClientRect();
    estallar(r.left + r.width / 2, r.top + r.height / 2, 40, 6);
  }
  var antes = null;
  // Cuánto se ha raspado: si ya es casi la mitad, se muestra la fecha
  function medirRaspado() {
    var d = rx.getImageData(0, 0, raspa.width, raspa.height).data, libres = 0, total = 0;
    for (var i = 3; i < d.length; i += 64) { total++; if (!d[i]) libres++; }
    if (libres / total > 0.45) descubrir();
  }
  function rascar(e) {
    var r = raspa.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    rx.globalCompositeOperation = 'destination-out';
    rx.lineWidth = 48; rx.lineCap = 'round';
    rx.beginPath(); rx.moveTo.apply(rx, antes || [x, y]); rx.lineTo(x + 0.1, y); rx.stroke();
    antes = [x, y];
    if (++trazos % 8 === 0) medirRaspado();
  }
  function soltar() { if (raspando && !descubierta) medirRaspado(); raspando = false; antes = null; }
  raspa.addEventListener('pointerdown', function (e) { raspando = true; raspa.setPointerCapture(e.pointerId); rascar(e); });
  raspa.addEventListener('pointermove', function (e) { if (raspando) rascar(e); });
  raspa.addEventListener('pointerup', soltar);
  raspa.addEventListener('pointercancel', soltar);
  $('revelar').addEventListener('click', descubrir);
  cubrir();
  if (document.fonts) document.fonts.ready.then(function () { if (!trazos) cubrir(); });
  window.addEventListener('resize', function () { if (!trazos) cubrir(); });

  // ---------- Tambor (sonido generado, sin archivos) ----------
  var audio, toques = 0;
  function golpear(agudo, cuando) {
    var t = audio.currentTime + (cuando || 0);
    var o = audio.createOscillator(), v = audio.createGain();
    o.frequency.setValueAtTime(agudo ? 330 : 170, t);
    o.frequency.exponentialRampToValueAtTime(agudo ? 190 : 65, t + 0.16);
    v.gain.setValueAtTime(agudo ? 0.5 : 0.9, t);
    v.gain.exponentialRampToValueAtTime(0.001, t + (agudo ? 0.18 : 0.35));
    o.connect(v); v.connect(audio.destination);
    o.start(t); o.stop(t + 0.4);
    return o;
  }
  function despertar() {
    var A = window.AudioContext || window.webkitAudioContext;
    if (!A) return false;
    audio = audio || new A();
    if (audio.state === 'suspended') audio.resume();
    return true;
  }
  function saltar() {
    var b = $('golpe'); b.classList.remove('pum'); void b.offsetWidth; b.classList.add('pum');
    var r = b.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  }
  $('golpe').addEventListener('click', function () {
    if (despertar()) golpear(toques % 2);
    var p = saltar();
    toques++;
    if (toques % 8 === 0) {
      estallar(p[0], p[1], 70, 8);
      $('toques').textContent = '¡Que viva la quinceañera!';
    } else {
      estallar(p[0], p[1], 4, 3);
      $('toques').textContent = toques % 8 === 1 && toques > 1 ? '¡Sigue tocando!' : 'Toques: ' + (toques % 8) + ' de 8';
    }
  });
  // ---------- Música: el tambor repica al mismo ritmo ----------
  var tema = $('cancion-fondo'), golpes = window.GOLPES || [], siguiente = 0, antesT = 0, quiereMusica = false;
  tema.volume = 0.8;
  function mostrarEstado() {
    var si = !tema.paused;
    $('musica').setAttribute('aria-pressed', si);
    $('musica').setAttribute('aria-label', si ? 'Pausar la música' : 'Poner la música');
    $('ritmo').textContent = si ? 'Pausar la música' : 'Poner la música';
  }
  function tocar() { quiereMusica = true; var p = tema.play(); if (p) p.catch(mostrarEstado); }
  function alternar() { if (tema.paused) tocar(); else { quiereMusica = false; tema.pause(); } }
  function repicar() {
    if (tema.paused) return;
    var t = tema.currentTime;
    if (t < antesT) siguiente = 0; // la canción volvió a empezar
    antesT = t;
    var toca = null;
    while (siguiente < golpes.length && golpes[siguiente][0] <= t) {
      if (t - golpes[siguiente][0] < 0.12) toca = golpes[siguiente];
      siguiente++;
    }
    var img = $('golpe').firstElementChild;
    if (toca && !sinMovimiento && img.animate) {
      var s = toca[1] ? 0.96 : 0.9;
      img.animate([{ transform: 'scale(' + s + ') rotate(' + (siguiente % 2 ? 3 : -3) + 'deg)' }, { transform: 'none' }], { duration: 170, easing: 'ease-out' });
    }
    requestAnimationFrame(repicar);
  }
  tema.addEventListener('play', function () { mostrarEstado(); requestAnimationFrame(repicar); });
  tema.addEventListener('pause', mostrarEstado);
  $('musica').addEventListener('click', alternar);
  $('ritmo').addEventListener('click', alternar);
  $('abrir').addEventListener('click', tocar);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) tema.pause(); else if (quiereMusica) tocar();
  });

  // ---------- Pase personal: ?n=Nombre&p=2 ----------
  var C = window.INVITACION || {};
  var SCRIPT = String(C.scriptUrl || '').trim();
  var ps = new URLSearchParams(location.search);
  // Un nombre escrito TODO EN MAYÚSCULAS (o todo en minúsculas) se muestra con mayúscula solo al inicio de cada palabra
  function nombreBonito(t) {
    if (t !== t.toUpperCase() && t !== t.toLowerCase()) return t;
    return t.toLowerCase().replace(/(^|[\s\-(\/.&])(\p{L})/gu, function (m, a, b) { return a + b.toUpperCase(); })
      .replace(/ (De|Del|Y|E)(?= )/g, function (m) { return m.toLowerCase(); });
  }
  var invitado = nombreBonito((ps.get('n') || '').trim().slice(0, 100));
  var pases = Math.min(20, Math.max(0, parseInt(ps.get('p'), 10) || 0));
  var tope = pases || 10;
  if (invitado || pases) {
    $('pase').hidden = false;
    if (invitado) { $('pase-nombre').textContent = invitado; $('nombre').value = $('de').value = invitado; }
    if (pases) {
      $('pase-num').textContent = pases;
      $('pase-texto').textContent = pases === 1 ? 'puesto reservado para ti' : 'puestos reservados en tu honor';
      $('puestos').max = pases; $('puestos').value = pases;
    }
  }
  // Envío a la hoja de Google cuando config.js tiene scriptUrl
  function guardar(datos) {
    return fetch(SCRIPT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(datos) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j.ok) throw new Error(j.error); });
  }
  function avisar(el, texto) { el.textContent = texto; el.hidden = false; }

  // ---------- Confirmación ----------
  var form = $('rsvp');
  form.addEventListener('change', function (e) {
    if (e.target.name === 'va') $('caja-puestos').hidden = e.target.value === 'no';
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var nombre = $('nombre').value.trim(), puestos = Number($('puestos').value);
    var marcada = form.querySelector('input[name=va]:checked'), va = marcada && marcada.value === 'si';
    var falla = !nombre ? 'Escribe tu nombre y apellido.'
      : !marcada ? 'Marca si podrás asistir o no.'
      : va && !(Number.isInteger(puestos) && puestos >= 1 && puestos <= tope) ? 'La cantidad de puestos va de 1 a ' + tope + '.' : '';
    $('error').textContent = falla;
    $('error').hidden = !falla;
    if (falla) return;
    if (SCRIPT) {
      var b = form.querySelector('button');
      b.disabled = true; avisar($('error'), 'Enviando…');
      guardar({ action: 'rsvp', nombre: nombre, asiste: va ? 'si' : 'no', personas: va ? puestos : 0, puestos: pases || '', invitado: invitado })
        .then(function () { avisar($('error'), va ? '¡Gracias, ' + nombre + '! Tu asistencia quedó confirmada.' : 'Gracias por avisarnos, ' + nombre + '. ¡Te extrañaremos!'); })
        .catch(function () { avisar($('error'), 'No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.'); })
        .then(function () { b.disabled = false; });
      return;
    }
    var texto = (va ? 'Hola, confirmo mi asistencia' : 'Hola, no podré asistir') + ' a los XV de Aisa Andrea (16 de enero de 2027).\nNombre: ' + nombre + (va ? '\nPuestos: ' + puestos : '');
    window.open('https://wa.me/' + TELEFONO + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
  });

  // ---------- Playlist y mensaje (por WhatsApp) ----------
  function enviar(texto) {
    window.open('https://wa.me/' + TELEFONO + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
  }
  $('form-cancion').addEventListener('submit', function (e) {
    e.preventDefault();
    var cancion = $('cancion').value.trim();
    $('cancion-error').textContent = 'Escribe la canción que quieres escuchar.';
    $('cancion-error').hidden = !!cancion;
    if (cancion && SCRIPT) {
      guardar({ action: 'cancion', cancion: cancion, nombre: invitado || $('nombre').value.trim() || $('de').value.trim() })
        .then(function () { avisar($('cancion-error'), '¡Gracias! Tu canción ya está en la playlist.'); $('cancion').value = ''; })
        .catch(function () { avisar($('cancion-error'), 'No se pudo enviar. Inténtalo de nuevo.'); });
    } else if (cancion) enviar('🎶 Canción para la playlist de los XV de Aisa Andrea: ' + cancion);
  });
  $('form-mensaje').addEventListener('submit', function (e) {
    e.preventDefault();
    var de = $('de').value.trim(), texto = $('texto').value.trim();
    $('mensaje-error').textContent = 'Escribe tu nombre y tu mensaje.';
    $('mensaje-error').hidden = !!(de && texto);
    if (!(de && texto)) return;
    var porWhatsApp = function () { enviar('💌 Mensaje para la quinceañera Aisa Andrea\nDe: ' + de + '\n' + texto); };
    if (!SCRIPT) return porWhatsApp();
    var b = e.target.querySelector('button');
    b.disabled = true; avisar($('mensaje-error'), 'Enviando…');
    guardar({ action: 'mensaje', nombre: de, mensaje: texto })
      .then(function () { avisar($('mensaje-error'), '¡Gracias, ' + de + '! Tu mensaje quedó guardado.'); $('texto').value = ''; })
      .catch(function () {
        avisar($('mensaje-error'), 'No se pudo guardar. ');
        var enlace = document.createElement('button');
        enlace.type = 'button'; enlace.className = 'boton'; enlace.textContent = 'Enviar por WhatsApp'; enlace.onclick = porWhatsApp;
        $('mensaje-error').appendChild(enlace);
      })
      .then(function () { b.disabled = false; });
  });

  // ---------- Galería de fotos (Drive) ----------
  var drive = ((window.INVITACION || {}).drive || '').trim();
  if (drive) {
    var boton = $('btnDrive'), qr = $('qrDrive');
    boton.href = qr.href = drive;
    qr.querySelector('img').src = 'img/qr-drive.png';
    boton.hidden = qr.hidden = false;
    $('drivePronto').hidden = true;
  }

})();

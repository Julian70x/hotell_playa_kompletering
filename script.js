
 
(function () {
  'use strict';
 
  /* ──────────────────────────────────────────
     Hamburger-meny
  ────────────────────────────────────────── */
  function initHamburger() {
    const knapp = document.getElementById('hamburger-knapp');
    const links = document.getElementById('nav-links');
    if (!knapp || !links) return;
 
    knapp.addEventListener('click', function () {
      const oppet = links.classList.toggle('oppen');
      knapp.setAttribute('aria-expanded', String(oppet));
    });
 
    // Stäng menyn om man klickar utanför
    document.addEventListener('click', function (e) {
      if (!knapp.contains(e.target) && !links.contains(e.target)) {
        links.classList.remove('oppen');
        knapp.setAttribute('aria-expanded', 'false');
      }
    });
 
    // Stäng med Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        links.classList.remove('oppen');
        knapp.setAttribute('aria-expanded', 'false');
        knapp.focus();
      }
    });
  }
 
  /* ──────────────────────────────────────────
     Bildspel
  ────────────────────────────────────────── */
  function initBildspel() {
    const bildspel = document.querySelector('.bildspel');
    if (!bildspel) return;
 
    const bilder = Array.from(bildspel.querySelectorAll('.bildspel-bild'));
    if (bilder.length === 0) return;
 
    let nuvarande = 0;
    let interval;
 
    // Skapa punktkontroller
    const kontroller = document.createElement('div');
    kontroller.className = 'bildspel-kontroller';
    kontroller.setAttribute('aria-label', 'Bildspel-navigation');
 
    bilder.forEach(function (_, i) {
      const punkt = document.createElement('button');
      punkt.className = 'bildspel-punkt' + (i === 0 ? ' aktiv' : '');
      punkt.setAttribute('aria-label', 'Visa bild ' + (i + 1));
      punkt.addEventListener('click', function () {
        visaBild(i);
        stoppAutospel();
        startAutospel();
      });
      kontroller.appendChild(punkt);
    });
 
    bildspel.insertAdjacentElement('afterend', kontroller);
 
    function visaBild(index) {
      bilder[nuvarande].classList.remove('synlig');
      kontroller.querySelectorAll('.bildspel-punkt')[nuvarande].classList.remove('aktiv');
      nuvarande = (index + bilder.length) % bilder.length;
      bilder[nuvarande].classList.add('synlig');
      kontroller.querySelectorAll('.bildspel-punkt')[nuvarande].classList.add('aktiv');
    }
 
    function startAutospel() {
      interval = setInterval(function () {
        visaBild(nuvarande + 1);
      }, 4500);
    }
 
    function stoppAutospel() {
      clearInterval(interval);
    }
 
    // Pausa vid hover
    bildspel.addEventListener('mouseenter', stoppAutospel);
    bildspel.addEventListener('mouseleave', startAutospel);
 
    // Swipe-stöd för mobil
    let startX = 0;
    bildspel.addEventListener('touchstart', function (e) {
      startX = e.changedTouches[0].clientX;
    }, { passive: true });
    bildspel.addEventListener('touchend', function (e) {
      const diff = e.changedTouches[0].clientX - startX;
      if (Math.abs(diff) > 40) {
        visaBild(diff < 0 ? nuvarande + 1 : nuvarande - 1);
      }
    }, { passive: true });
 
    // Starta
    visaBild(0);
    startAutospel();
  }
 
  /* ──────────────────────────────────────────
     Formulär-validering & Toast
  ────────────────────────────────────────── */
  function visaToast(meddelande, typ) {
    let toast = document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = meddelande;
    toast.style.backgroundColor = typ === 'fel' ? '#8b1a1a' : 'var(--hav-djup)';
    toast.classList.add('synlig');
    setTimeout(function () { toast.classList.remove('synlig'); }, 4000);
  }
 
  function initFormular() {
    const skickaKnapp = document.querySelector('.knapp[data-skicka]');
    if (!skickaKnapp) return;
 
    skickaKnapp.addEventListener('click', function () {
      const fornamn = document.getElementById('fornamn');
      const efternamn = document.getElementById('efternamn');
      const rumstyp = document.getElementById('rumstyp');
      const incheckning = document.getElementById('incheckning');
      const utcheckning = document.getElementById('utcheckning');
 
      if (!fornamn || !efternamn || !rumstyp || !incheckning || !utcheckning) return;
 
      // Rensa tidigare fel
      [fornamn, efternamn, rumstyp, incheckning, utcheckning].forEach(function (el) {
        el.style.borderColor = '';
      });
 
      let fel = [];
 
      if (!fornamn.value.trim()) fel.push('förnamn');
      if (!efternamn.value.trim()) fel.push('efternamn');
      if (!rumstyp.value) fel.push('rumstyp');
      if (!incheckning.value) fel.push('incheckning');
      if (!utcheckning.value) fel.push('utcheckning');
 
      if (utcheckning.value && incheckning.value && utcheckning.value <= incheckning.value) {
        fel.push('datum');
        utcheckning.style.borderColor = '#8b1a1a';
      }
 
      if (fel.length > 0) {
        fel.forEach(function (f) {
          const el = document.getElementById(f);
          if (el) el.style.borderColor = '#8b1a1a';
        });
        visaToast('Vänligen fyll i alla obligatoriska fält korrekt.', 'fel');
        return;
      }
 
      visaToast('Tack! Din bokning har tagits emot. Vi hör av oss snart.', 'ok');
 
      // Nollställ formulär
      [fornamn, efternamn, incheckning, utcheckning].forEach(function (el) {
        el.value = '';
      });
      rumstyp.value = '';
      const ovrigt = document.getElementById('ovrigt');
      if (ovrigt) ovrigt.value = '';
    });
  }
 
  /* ──────────────────────────────────────────
     Transport-radio
  ────────────────────────────────────────── */
  function initTransport() {
    const radios = document.querySelectorAll('input[name="transport"]');
    radios.forEach(function (radio) {
      radio.addEventListener('change', function () {
        if (this.value === 'ja') {
          visaToast('Transport bokad! Vi hämtar dig på flygplatsen.', 'ok');
        }
      });
    });
  }
 
  /* ──────────────────────────────────────────
     Init
  ────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', function () {
    initHamburger();
    initBildspel();
    initFormular();
    initTransport();
  });
 
})();

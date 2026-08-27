/* =========================================================================
   Garderie Charlot et Charlotte — démo Vaelor Design
   1. le menu du téléphone
   2. le fondu croisé de l'archétype A7 (l'image suit la section lue)
   3. les compteurs du fil des repères
   4. les apparitions au défilement
   Tout ce qui bouge est coupé si le visiteur a demandé moins de mouvement ;
   le fondu croisé, lui, devient un changement instantané — les images
   doivent rester visibles, jamais disparaître.
   ========================================================================= */
(function () {
  'use strict';

  var reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tous = function (s) { return [].slice.call(document.querySelectorAll(s)); };

  /* ---------- 1. Menu du téléphone ---------- */
  var btn = document.getElementById('btnMenu');
  var nav = document.getElementById('navMob');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var ouvert = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', ouvert ? 'false' : 'true');
      btn.setAttribute('aria-label', ouvert ? 'Ouvrir le menu' : 'Fermer le menu');
      nav.classList.toggle('ouvert', !ouvert);
    });
    nav.addEventListener('click', function (e) {
      if (e.target && e.target.tagName === 'A') {
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-label', 'Ouvrir le menu');
        nav.classList.remove('ouvert');
      }
    });
  }

  /* ---------- 2. Le fondu croisé du splitscreen ----------
     Une bande étroite au milieu de l'écran sert d'arbitre : le panneau qui
     la traverse commande l'image. Sur téléphone les trois images sont
     empilées et toujours visibles — la classe ne change alors rien. */
  var medias = tous('.media');
  var panneaux = tous('.panneau');

  function activer(n) {
    for (var i = 0; i < medias.length; i++) {
      var actif = medias[i].getAttribute('data-media') === n;
      medias[i].classList.toggle('est-actif', actif);
    }
  }

  if (medias.length && panneaux.length && 'IntersectionObserver' in window) {
    var oeil = new IntersectionObserver(function (entrees) {
      for (var i = 0; i < entrees.length; i++) {
        if (entrees[i].isIntersecting) {
          activer(entrees[i].target.getAttribute('data-media'));
        }
      }
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    panneaux.forEach(function (p) { oeil.observe(p); });
  }

  /* ---------- 3. Les compteurs ----------
     Seuls les nombres portant data-compte montent : « 3 mois à 5 ans » et
     « Familiale » n'ont rien à compter et restent tels quels. */
  var nombres = tous('[data-compte]');
  if (!reduit && nombres.length && 'IntersectionObserver' in window) {
    var oeil2 = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (!e.isIntersecting) { return; }
        oeil2.unobserve(e.target);
        var el = e.target;
        var fin = parseInt(el.getAttribute('data-compte'), 10);
        if (!isFinite(fin) || fin < 2) { return; }
        var depart = null;
        var pas = function (t) {
          if (depart === null) { depart = t; }
          var p = Math.min((t - depart) / 1100, 1);
          p = 1 - Math.pow(1 - p, 3);
          el.textContent = String(Math.round(fin * p));
          if (p < 1) { requestAnimationFrame(pas); }
        };
        requestAnimationFrame(pas);
      });
    }, { threshold: 0.6 });
    nombres.forEach(function (el) { oeil2.observe(el); });
  }

  /* ---------- 4. Apparitions au défilement ----------
     L'animation est posée par le JS : sans JS, tout reste visible. Elle est
     retirée à la fin, sinon son remplissage « both » bloquerait les survols
     (piège déjà rencontré sur une autre démo). */
  if (!reduit && 'IntersectionObserver' in window) {
    var oeil3 = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (!e.isIntersecting) { return; }
        oeil3.unobserve(e.target);
        var enfants = [].slice.call(e.target.children);
        enfants.forEach(function (k, i) {
          k.style.animation = 'monte .8s cubic-bezier(.16,1,.3,1) ' + (Math.min(i, 8) * 90) + 'ms both';
          k.addEventListener('animationend', function () { k.style.animation = ''; }, { once: true });
        });
      });
    }, { threshold: 0.2 });
    tous('.fil-liste, .avis-liste').forEach(function (el) { oeil3.observe(el); });
  }

})();

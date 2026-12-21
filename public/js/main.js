document.addEventListener('DOMContentLoaded', function () {
  var yr = document.getElementById('yr');
  if (yr) { yr.textContent = new Date().getFullYear(); }

  // Email addresses are never written whole in the page source (so simple harvesters miss them). The page has
  // <a class="js-email" data-user="privacy">privacy at mathscourses.uk</a>; this joins the parts into a real link.
  // Without JavaScript the readable "privacy at mathscourses.uk" text stays, which a person can still type.
  var links = document.querySelectorAll('a.js-email[data-user]');
  for (var i = 0; i < links.length; i++) {
    var address = links[i].getAttribute('data-user') + '@' + location.hostname.replace(/^www\./, '');
    links[i].textContent = address;
    links[i].setAttribute('href', 'mailto:' + address);
  }

  // A link marked data-double-click only opens on two quick clicks (or two quick presses of Enter), with a hint after the first one.
  // Used for the KS1 card on /courses until the course opens; without JavaScript the link is an ordinary link.
  var guardedLinks = document.querySelectorAll('a[data-double-click]');
  for (var g = 0; g < guardedLinks.length; g++) {
    (function (guardedLink) {
      var lastClickAt = 0;
      var card = guardedLink.closest('.card');
      var hint = card ? card.querySelector('.double-click-hint') : null;
      guardedLink.addEventListener('auxclick', function (event) { event.preventDefault(); });
      guardedLink.addEventListener('click', function (event) {
        event.preventDefault();
        var now = Date.now();
        if (now - lastClickAt <= 900) { lastClickAt = 0; window.location.href = guardedLink.getAttribute('href'); return; }
        lastClickAt = now;
        if (hint) { hint.textContent = 'Click or press Enter twice, quickly, to open it.'; }
      });
    })(guardedLinks[g]);
  }
});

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

  // A card marked data-double-click-href opens that page when it is double clicked, with no link or hint shown.
  // Used for the KS1 card on /courses until the course opens (a private way in for review).
  var doubleClickCards = document.querySelectorAll('[data-double-click-href]');
  for (var g = 0; g < doubleClickCards.length; g++) {
    (function (card) {
      card.addEventListener('dblclick', function () { window.location.href = card.getAttribute('data-double-click-href'); });
    })(doubleClickCards[g]);
  }
});

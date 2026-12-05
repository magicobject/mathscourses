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
});

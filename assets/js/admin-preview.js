// L'admin envoie l'élément en cours d'édition (et ses voisins) par postMessage ;
// on le rend avec les mêmes fonctions que le site (assets/js/api.js).
(function () {
  var root = document.getElementById('preview-root');
  var lastId = null;
  window.navigateToPost = function () {};

  // Rien ne doit quitter l'aperçu : les liens sont neutralisés.
  document.addEventListener('click', function (e) {
    if (e.target.closest('a')) e.preventDefault();
  }, true);

  function renderCard(msg) {
    var current = Object.assign({}, msg.item, { id: msg.item.id || 'new' });
    var others = (msg.siblings || []).filter(function (c) { return c.id !== current.id; });
    var cards = sortCards(others.concat([current]));
    root.innerHTML = '<h1>' + escapeHtml(msg.pageTitle) + '</h1>'
      + '<div class="experience-grid">' + cards.map(renderCardHtml).join('') + '</div>'
      + '<p class="admin-preview-label">La fiche de cette carte</p>'
      + '<div class="fiche">' + renderCardDetailHtml(current) + '</div>';
    return root.querySelector('.experience-card[data-id="' + CSS.escape(String(current.id)) + '"]');
  }

  function renderPost(msg) {
    var post = Object.assign({}, msg.item, { id: msg.item.id || 'new' });
    root.innerHTML = '<div id="post-detail-content">' + renderPostDetailHtml(post) + '</div>'
      + '<p class="admin-preview-label">Dans la liste des publications</p>'
      + '<div class="posts-grid">' + renderPostCardHtml(post) + '</div>';
    return root.querySelector('.post-card');
  }

  window.addEventListener('message', function (e) {
    if (e.origin !== window.location.origin || !e.data || !e.data.adminPreview) return;
    var msg = e.data;
    var el = msg.kind === 'card' ? renderCard(msg) : renderPost(msg);
    if (el && msg.kind === 'card') el.classList.add('admin-preview-current');
    var key = msg.kind + ':' + (msg.item.id || 'new');
    // On ne fait défiler qu'à l'ouverture, pas à chaque frappe.
    if (el && key !== lastId) el.scrollIntoView({ block: 'center' });
    lastId = key;
  });

  if (window.parent !== window) window.parent.postMessage({ adminPreviewReady: true }, window.location.origin);
}());

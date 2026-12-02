document.getElementById('back-to-posts').addEventListener('click', function(e) {
  e.preventDefault();
  // Go back to list (remove slug from URL)
  window.location.href = 'posts';
});

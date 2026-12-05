// Un article ou une fiche partagé doit s'annoncer avec son titre et son image :
// les robots de LinkedIn et autres n'exécutent pas le JavaScript. Ces adresses
// passent donc par api/page.js, qui écrit les balises dans la page.
export const config = {
  matcher: ['/navigation/posts', '/navigation/fiche', '/en/navigation/posts', '/en/navigation/fiche'],
};

export default function middleware(request) {
  const url = new URL(request.url);
  const isPost = url.pathname.endsWith('/posts');
  // Sans contenu précis (la liste des publications), la page reste statique.
  if (!url.searchParams.has(isPost ? 'slug' : 'id')) return undefined;

  const target = new URL('/api/page', url);
  target.search = url.search;
  target.searchParams.set('type', isPost ? 'post' : 'card');
  if (url.pathname.startsWith('/en/')) target.searchParams.set('lang', 'en');
  else target.searchParams.delete('lang');
  // Même réponse que rewrite() de @vercel/functions, sans la dépendance.
  return new Response(null, { headers: { 'x-middleware-rewrite': String(target) } });
}

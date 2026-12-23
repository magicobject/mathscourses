// The address a built page is served at. Cloudflare's asset hosting (its default "html_handling") serves x.html at
// /x and dir/index.html at /dir/, and redirects the file's own name there. Canonical links, link preview tags and
// sitemaps must name the address served, not the file.
export const servedPath = (path) => path.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');

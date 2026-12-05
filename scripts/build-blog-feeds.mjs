// Writes public/blog/feed.xml (RSS) and public/sitemap.xml from the MDX posts in content/blog.
// Runs before `next build` and `next dev` (npm pre-scripts). Output is git-ignored.
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const SITE = 'https://createdao.org';
const root = process.cwd();
const postsDir = path.join(root, 'content', 'blog');

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const posts = fs
  .readdirSync(postsDir)
  .filter((f) => f.endsWith('.mdx'))
  .map((f) => {
    const { data } = matter(fs.readFileSync(path.join(postsDir, f), 'utf8'));
    const slug = f.replace(/\.mdx$/, '');
    return {
      url: `${SITE}/blog/${slug}`,
      title: data.title,
      description: data.description,
      date: data.date,
      updated: data.updated || data.date,
      category: data.category || 'Guides',
    };
  });

// The guide that used to be a blog post and is now its own page (see src/lib/blog.ts).
const guide = JSON.parse(
  fs.readFileSync(path.join(root, 'public', 'locales', 'en', 'how-to-create-a-dao.json'), 'utf8'),
).meta;
posts.push({
  url: `${SITE}/how-to-create-a-dao`,
  title: guide.ogTitle,
  description: guide.description,
  date: '2026-02-23',
  updated: guide.dateModified,
  category: 'Guides',
});
posts.sort((a, b) => b.date.localeCompare(a.date));

const rfc822 = (iso) => new Date(`${iso}T12:00:00Z`).toUTCString();
const newest = posts.reduce((m, p) => (p.updated > m ? p.updated : m), '1970-01-01');

const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>CreateDAO Blog</title>
    <link>${SITE}/blog</link>
    <description>Guides &amp; tutorials for DAO creation</description>
    <language>en</language>
    <lastBuildDate>${rfc822(newest)}</lastBuildDate>
    <atom:link href="${SITE}/blog/feed.xml" rel="self" type="application/rss+xml"/>
${posts
  .map(
    (p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${p.url}</link>
      <guid isPermaLink="true">${p.url}</guid>
      <pubDate>${rfc822(p.date)}</pubDate>
      <category>${esc(p.category)}</category>
      <description>${esc(p.description)}</description>
    </item>`,
  )
  .join('\n')}
  </channel>
</rss>
`;

const pages = [
  { url: `${SITE}/`, priority: '1.0' },
  { url: `${SITE}/create`, priority: '0.9' },
  { url: `${SITE}/daos`, priority: '0.7' },
  { url: `${SITE}/dao-features`, priority: '0.7' },
  { url: `${SITE}/blog`, priority: '0.7', lastmod: newest },
  ...posts.map((p) => ({ url: p.url, priority: '0.8', lastmod: p.updated })),
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    (p) =>
      `  <url><loc>${p.url}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ''}<priority>${p.priority}</priority></url>`,
  )
  .join('\n')}
</urlset>
`;

fs.mkdirSync(path.join(root, 'public', 'blog'), { recursive: true });
fs.writeFileSync(path.join(root, 'public', 'blog', 'feed.xml'), rss);
fs.writeFileSync(path.join(root, 'public', 'sitemap.xml'), sitemap);
console.log(`blog feeds: ${posts.length} posts → public/blog/feed.xml, public/sitemap.xml`);

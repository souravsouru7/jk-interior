/**
 * Tells Bing and other IndexNow search engines about every page in the sitemap.
 * Run it after a deploy: npm run indexnow
 * The key is public by design: it only proves that we control the website.
 */
const SITE = "https://www.thejkinteriors.com";
const KEY = "432bf26fdbe30f45840caf9b69f624d1";
const keyLocation = `${SITE}/${KEY}.txt`;

const text = async (url) => {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`${url} answered ${res.status}. Deploy the new site first.`);
  return res.text();
};

try {
  const [key, sitemap] = await Promise.all([text(keyLocation), text(`${SITE}/sitemap.xml`)]);
  if (key.trim() !== KEY) throw new Error(`${keyLocation} does not contain the key.`);
  const urlList = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  if (!urlList.length) throw new Error("The sitemap has no pages.");
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation, urlList }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`IndexNow answered ${res.status}: ${await res.text()}`);
  console.log(`Sent ${urlList.length} pages (${res.status}).`);
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}

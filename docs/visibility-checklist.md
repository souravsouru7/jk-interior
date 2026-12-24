# Getting JK Interiors found: checklist

The website is only half of the work. Google and AI assistants trust a business more when many
places on the web say the same thing about it. Use the exact text below everywhere.

## Text to paste

**Name:** JK Interiors
**Address:** MB Constructions, Alkapuri Township, Manikonda, Hyderabad, Telangana
**Phone:** +91 90630 96060 (always the main number)
**More numbers:** +91 80999 61514, +91 97031 99909
**Email:** info.thejkinteriors@gmail.com
**Website:** https://www.thejkinteriors.com/
**Main category:** Interior designer

**Short description**
> JK Interiors is an interior design studio in Manikonda, Hyderabad, that designs and executes residential, commercial and turnkey interiors, modular kitchens and custom furniture.

**Long description**
> JK Interiors is an interior design studio in Manikonda, Hyderabad. We design and execute homes, offices, shops and hospitality spaces, along with modular kitchens, wardrobes and custom furniture. Our turnkey service covers concept, budget planning, materials, project management, installation, styling and handover. You can see your space in 3D and virtual reality before work begins. We have 4.5+ years of experience, 100+ happy clients and 50+ projects delivered. A typical project takes 45 to 60 days and comes with a 10 year material warranty and 1 year of free maintenance.

**Instagram bio**
> Interior design studio, Manikonda, Hyderabad
> Homes, offices, kitchens, turnkey
> 100+ happy clients
> +91 90630 96060

## 1. On the day the new site goes live

- [ ] Open https://www.thejkinteriors.com/robots.txt, /sitemap.xml and /llms.txt. All three should load.
- [ ] **Google Search Console** (search.google.com/search-console): add the site. If it gives you an HTML tag, copy only the code inside `content="..."` into a Vercel environment variable named `GOOGLE_SITE_VERIFICATION` and redeploy. Then submit `sitemap.xml`, and use URL Inspection to request indexing for the home page and the service pages.
- [ ] **Bing Webmaster Tools** (bing.com/webmasters): import the site from Search Console. If you verify by tag instead, use the variable `BING_SITE_VERIFICATION`.
- [ ] Run `npm run indexnow` in the project folder.
- [ ] Test the home page and one service page at search.google.com/test/rich-results.

## 2. In the first week: Google Business Profile

This matters most for searches like "interior designers near me" and for Google Maps.

- [ ] Create or claim the profile at business.google.com and verify it.
- [ ] If an old profile shows the Sainikpuri address, edit that one. Do not create a second.
- [ ] Copy the profile's share link into `MAP_LINK` in `src/lib/company.ts`. Until then the website map shows Alkapuri Township, not the exact building.
- [ ] Add the category, services, phone, website, real opening hours and the long description.
- [ ] Add at least 15 real photos: studio, team, sites in progress, finished rooms.
- [ ] Ask every happy client for a Google review, and reply to each one. Never write or buy reviews: Google removes them and can suspend the profile.

## 3. In the first month: other listings

Use the same name, address and main phone number each time.

- [ ] Instagram: update the bio and the website link
- [ ] Justdial
- [ ] Houzz
- [ ] IndiaMART
- [ ] Sulekha
- [ ] LinkedIn company page
- [ ] Bing Places (it can import from Google Business Profile)
- [ ] Facebook page

When you have new profiles, add their links to `sameAs` in `src/lib/schema.ts`.

## 4. Every month

- [ ] Add one finished project with real photos, the area, the size, the time it took and what the client needed.
- [ ] Ask the questions below in ChatGPT, Gemini, Perplexity and Google. Note whether JK Interiors appears and whether the facts are right. Turn web search on where there is a choice.

1. What is JK Interiors in Hyderabad?
2. Where is JK Interiors Manikonda located?
3. What is the phone number of JK Interiors Hyderabad?
4. What services does thejkinteriors.com offer?
5. What warranty does JK Interiors Hyderabad give?
6. How long does JK Interiors take to finish a home?
7. Who are good interior designers in Manikonda?
8. Which companies do turnkey interiors in Hyderabad?
9. Who makes modular kitchens near Manikonda, Hyderabad?
10. Which Hyderabad interior designers offer VR walkthroughs?

Questions 1 to 6 should start working first, after search engines have read the new site.
Questions 7 to 10 are competitive and depend mostly on reviews, listings and real projects.
Nobody can promise a position or a mention, so be careful with anyone who sells one.

## Founders: showing up when people search their names

The website now has a page for each founder: `/about/jashwanth` and `/about/kushal-bandari`.
Many people are called Jashwanth, so that name alone will be hard to rank for. "Jashwanth JK Interiors"
is realistic. Using a full name everywhere would help a lot.

- [ ] Each founder: a LinkedIn profile with the title "Founder at JK Interiors" or "Co-Founder at JK Interiors", Hyderabad, and a link to their page on the website.
- [ ] Add those LinkedIn links to `links` in `src/lib/people.ts`.
- [ ] Add a clear portrait photo of each founder to the website and LinkedIn.
- [ ] Name both founders in the Instagram bio or a pinned post.
- [ ] Ask each month: "Who founded JK Interiors in Hyderabad?" and "Who is Kushal Bandari of JK Interiors?"

## If a company detail changes

Change it in `src/lib/company.ts` (facts), `src/lib/people.ts` (founders), `src/lib/services.ts` or `src/lib/faqs.ts`, update
`LAST_UPDATED`, and check the page descriptions in `src/app/*/page.*`. Then update every listing above.

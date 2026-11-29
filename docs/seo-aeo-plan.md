# tycodes.dev search and AI search plan

Written Nov 29, 2026. Covers what the site already does well, what is missing, and how a blog and a daily post agent would work.

## Was anything broken or quietly undone

No hidden damage was found in the code. The search setup is in place and working.

- Every page ships as full HTML (the build prerenders each page), so bots that do not run JavaScript can read all the copy. This is the most important technical piece and it is done right.
- Titles, descriptions, canonical links, Open Graph, JSON-LD (business, website, each service, breadcrumbs), robots.txt, sitemap.xml and llms.txt are all present and correct on the live site.
- The Nov 6 redesign (co-authored with Claude, merged on main) removed the old pages on purpose. Gone since then are the Services and pricing page with the $999 Website Infrastructure tier, Automation, Digital Presence, Ship Com, Growth Operations, Brand, Projects, the manual savings calculator, and dark mode. Old URLs redirect, so nothing 404s. Automation came back on Nov 20 as the new AI Automation page, and the workflow map was added then too. Worth a check that dropping the $999 package and the savings calculator was what you wanted.
- The site went from 10 URLs in the sitemap to 5. Fewer pages means fewer chances to answer a question.

Two real problems turned up on the live site.

1. Prices could read as $0. The price counter reset its text to $0 until the card scrolled into view (seen on the live home page Nov 29). Any bot that runs JavaScript but does not scroll (AI browsing agents, screenshot tools) saw "Starting at $0/mo" on every service. Fixed in this PR.
2. robots.txt says two opposite things. Cloudflare adds its own managed block at the top that blocks AI training bots (GPTBot, ClaudeBot, Google-Extended, Amazonbot, Meta and others). The repo file below it allows the same bots. Search bots (OAI-SearchBot, Claude-SearchBot, PerplexityBot) are allowed by both, so AI answers can still cite you, but the file is contradictory. This is a Cloudflare dashboard setting, not code. See fix 2.

## Ranked fixes, biggest impact first

1. Get indexed. A web search for tycodes.dev returned no result for the site at all. Verify the site in Google Search Console and Bing Webmaster Tools, submit the sitemap in both, and request indexing for the four pages. Bing matters a lot here because ChatGPT search leans on the Bing index. Only you can do this, since it needs your accounts.
2. Settle the robots.txt conflict. In Cloudflare, AI Crawl Control (or Security, Bots) has the managed robots.txt and possibly a "Block AI bots" rule. If you want AI models to know Tycodes as well as cite it, turn the managed block off and keep the repo file. If you would rather keep training bots out, keep Cloudflare's block and remove the GPTBot, ClaudeBot and Google-Extended lines from public/robots.txt. Also make sure no Cloudflare rule blocks OAI-SearchBot, Claude-SearchBot, PerplexityBot or Bingbot, since those are the ones that put you in answers.
3. One brand, said the same way everywhere. The site header shows a code mark and "Tycodes". Your chosen logo is the prompt mark with "tycodes_" and the tagline "your in-house tech guy", and the tagline appears nowhere on the site. AI tools match a business across sources by name, so pick the exact name form and use it in the site header, title tags, schema, Google Business Profile and socials. Put the tagline on the page and add it to the schema as the slogan.
4. Match the service area to your Google Business Profile. The profile lists Broward, Miami-Dade, West Palm Beach and Naples. The site says Broward, Miami-Dade and Palm Beach counties, and the Nov 20 AI Automation commit removed Naples on purpose. If Naples is out, take it off the profile too, so both say the same thing.
5. Link your other profiles in the schema. The business schema only links GitHub. Add your Google Business Profile link, LinkedIn, Instagram, X, and any Fiverr or Upwork profile to sameAs. Send me the links and it is a two minute change.
6. Give the home page H1 the what and where. "Is your website working for you? Find out free." says nothing about who you are or where you work. Something like "Your in-house tech guy for South Florida businesses" with the audit line under it would help both Google and AI tools. Your call on the words.
7. Add proof pages. A short work page (the auditor, the tycodes.app demo maker, any client results you can share) and a fuller About section with your background give AI tools and Google a reason to trust and recommend you.
8. Off-site mentions. AI answers lean on what other sites say. Reviews on your Google profile, plus listings on Bing Places, Apple Business Connect, Yelp and agency directories like Clutch, all with the same name, email and area.
9. Real 404 pages. Unknown URLs return the home page with a 200 status. Google treats that as a soft 404. Fixing it means giving /audit its own HTML shell first, so it is a medium task, not a quick one.
10. The blog, below.

Done in this PR. Visible common questions on every page with matching FAQPage markup (AI Automation keeps its own list), the $0 price fix, old URLs redirecting to their closest page (/automation to AI Automation, /ship-com to 3D Scroll Shop), AI Automation and a common questions section in llms.txt, and updated sitemap dates.

## Blog plan

How it fits this stack. Posts live as markdown files in content/blog/, one file per post, with a small header block (title, description, date, updated date, tags, optional questions and answers). The build already prerenders pages, so it would also render /blog and /blog/post-name to full static HTML. Crawlers and AI bots see the whole post with no JavaScript.

Each post gets
- its own title, description and canonical link from the header block
- BlogPosting and BreadcrumbList schema, with you as the author and Tycodes as the publisher
- FAQPage schema only when the post has a visible questions section
- a link to the one service page it relates to, and a book-an-audit button

The build would generate sitemap.xml and the llms.txt post list from the posts folder, so a new post shows up in both without anyone editing them. An RSS feed at /blog/rss.xml comes for free.

New pieces needed are a markdown parser (a small, widely used package like marked) and a few changes to routes.ts, seo.ts and scripts/prerender.mjs. I would ask before adding the package.

## Daily post agent

How it would run
1. Topic source. A backlog file of real questions, fed by the outreach channel's lead problem tags (unanswered phones, no online booking, weak Google listing), questions owners ask on your calls, questions in your Google profile, and what the auditor finds. Real questions beat keyword lists for AI answers.
2. Draft. The agent picks the next topic, writes the post in your voice, and adds one thing only Tycodes has (an anonymized audit finding, a real setup you did, a number from the auditor).
3. Checks before you see it. No em dashes, no colons in the body, a banned list of AI sounding phrases, the first two sentences answer the question directly, every claim about prices or services matches the site, links work.
4. Review. It opens a pull request with the post. You read it, edit or close it.
5. Publish. Merging is publishing, since main deploys to tycodes.dev. Nothing goes live without your merge.

## The risk with daily AI posts

Google's spam policies target scaled content, meaning lots of pages made mainly to rank, and AI written filler is the common case. Thin posts can pull down how Google sees the whole site, not just the posts. AI tools also skip generic posts, because they cite pages that say something specific.

Suggested cadence and bar
- Start at two posts a week, not daily. Move to daily only if Search Console shows the posts getting impressions after two or three months.
- Each post answers one specific question a South Florida business owner would ask, in the first two sentences.
- Each post has something real in it that a generic AI article would not (an example, a number, a screenshot, a local detail).
- 700 to 1,500 words, no padding, one clear next step.
- You approve every post.

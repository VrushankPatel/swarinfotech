# Content Single Source of Truth (`siteContent.json`)

Every page, service, role, team member, and blog post on the Swar Infotech site is driven by **`content/siteContent.json`**.
The file is organized top-to-bottom by **website section**, so HR or content pipelines only need to edit the section they want to update.

## Sections at a Glance

| Section Key | Controls |
| --- | --- |
| `company` | Company name, legal name, Bangalore address, project email, website, `linkedinUrl`, copyright |
| `seo` | Browser title, meta description, VLSI/semiconductor SEO keywords, Schema.org topics |
| `hero` | Home hero headline, intro summary, and 3 key metrics |
| `ecosystem` | Technical strip (EDA tools, process nodes, standards/IP, verticals) |
| `capabilitiesIntro` & `capabilities` | List of engineering services (auto-numbered `01`, `02`, ...) |
| `processIntro` & `process` | Stage-gated spec-to-silicon steps (auto-numbered `[01]`, `[02]`, ...) |
| `approachIntro`, `approach`, `capabilityMatrix`, `engagementModels` | Why Swar Infotech, capability matrix rows, and engagement models |
| `teamIntro` & `team` | Dedicated **`/team`** page — culture pillars & leadership/engineering profiles |
| `careersIntro` & `careers` | Dedicated **`/careers`** page — hiring banner, `talentEmail`, benefits, and compact open roles (`status: "open" \| "closed"`, `category`, `department`, `experience`, `location`, plus modal details) |
| `blogIntro` & `blog` | Dedicated **`/blog`** page & **`/blog/<slug>`** articles (`status: "published" \| "draft"`, `date`, `updatedAt`, `tags`, `excerpt`, and structured `content[]` paragraphs/headings/lists/code) |
| `contact` | Contact section copy, NDA note, optional webhook `submitEndpoint`, and confirmation text |

## Pipeline Workflow

1. Update `content/siteContent.json` (manually or via automated HR/CMS pipeline).
2. Run `npm run validate:content` (also runs automatically inside `npm run build`).
3. Run `npm run build` to generate `dist/` (with `index.html`, `robots.txt`, and `sitemap.xml` covering `/`, `/team`, `/careers`, `/blog`, and all blog slugs).
4. Serve statically with `npx serve -s dist`.

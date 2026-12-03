# MadeInVT and SouthernVT draft content

Draft listings and pages only. Nothing in this folder has been pushed, opened as a pull request, or deployed.

The live site format this data follows is the `BusinessListing` type in both repos (`id`, `name`, `slug`, `category`, `town`, `county`, `address`, `phone`, `website`, `description`, `status`, `claimStatus`, `source`, `completenessScore`, `isFeatured`, `isFoundingPartner`, `isVerified`, `createdAt`, `updatedAt`, `lastReviewedAt`). MadeInVT also has a `makers.json` file in the `Vermont100Maker` shape used by `data/vermont100Makers.ts`.

All listings are `status: "basic"`, `claimStatus: "unclaimed"`, and `isVerified: false`. They are ready for review, not for a silent production merge.

## Counts (as of December 2, 2026, ET)

- SouthernVT business listings: 490 (184 with a website, 380 with an address, 229 with a phone)
- MadeInVT business listings: 392 (125 with a website, 273 with an address, 169 with a phone)
- MadeInVT maker records: 392 (same set, maker schema)
- SouthernVT town pages: 19
- SouthernVT category pages: 8
- MadeInVT category pages: 8
- MadeInVT region pages: 4
- About and FAQ: one of each per site

## What was added

SouthernVT listings start from the 126 existing seed records, then add visitor-facing businesses in Windham County, Bennington County, and southern Windsor County. MadeInVT listings start from the existing maker seed list, then add Vermont makers and producers statewide. Travel inns, waterfalls, and ski-area listings were not used to pad MadeInVT.

Each listing has an original description. Contact fields are filled only when they were already public. National fast-food chains, cannabis retailers, and out-of-state (NH/NY/MA) records were left out.

## Sources

- Existing site seeds in the cloned repos (format reference only)
- OpenStreetMap, via the Overpass API (name, town, category, and contact tags). Fact use only; descriptions are not copied from OSM. Attribute OpenStreetMap contributors if you publish derived map facts: https://www.openstreetmap.org/copyright
- Vermont Crafts Council public member pages: https://www.vermontcrafts.com/all-artists/
- Brattleboro Area Chamber of Commerce public member listings: https://www.brattleborochamber.org/listings/

Provenance for every listing, including source URLs, is in:

- `southernvt/business-listings-provenance.json`
- `madeinvt/business-listings-provenance.json`

## Folder map

- `southernvt/business-listings.json` — importable BusinessListing array
- `southernvt/towns/` — town pages with original copy and a listing index
- `southernvt/categories/` — category landings
- `southernvt/pages/about.md`, `southernvt/pages/faq.md`
- `madeinvt/business-listings.json` — importable BusinessListing array
- `madeinvt/makers.json` — Vermont100Maker-shaped array
- `madeinvt/categories/`, `madeinvt/regions/`, `madeinvt/pages/`
- `_build/` — scripts used to assemble the drafts
- `_repos/` — local clones used only to read the live schema; not for commit or deploy
- `southernvt/guides/` — five new full-length draft articles (do not replace existing live short guides)
- `madeinvt/guides/` — five new full-length draft articles (do not replace existing live short guides)

## Draft guides (December 2, 2026)

All ten are markdown files with Article-shaped YAML frontmatter, `status: draft`, empty `publishedAt` and `featuredImage`, and a Sources section. They were not imported into the repos, and nothing was pushed, PRed, or deployed.

SouthernVT (`southernvt/guides/`):

- hamilton-falls-hike.md — Hiking to Hamilton Falls in Jamaica State Park — keyword: Hamilton Falls Vermont hike
- mount-snow-vs-stratton-vs-bromley.md — Mount Snow vs. Stratton vs. Bromley — keyword: Mount Snow vs Stratton vs Bromley
- southern-vermont-fall-foliage-itinerary.md — A Southern Vermont Fall Foliage Itinerary — keyword: southern Vermont fall foliage itinerary
- weekend-in-manchester-vermont.md — A Weekend in Manchester, Vermont — keyword: weekend in Manchester Vermont
- mud-season-southern-vermont.md — Mud Season in Southern Vermont — keyword: mud season southern Vermont

MadeInVT (`madeinvt/guides/`):

- how-to-tell-made-in-vermont.md — How to Tell If Something Is Really Made in Vermont — keyword: how to tell made in Vermont
- visiting-simon-pearce-quechee.md — Visiting the Simon Pearce Studio in Quechee — keyword: visiting Simon Pearce Quechee
- visiting-king-arthur-baking-norwich.md — Visiting King Arthur Baking in Norwich — keyword: visiting King Arthur Baking Norwich
- vermont-cheese-trail.md — How to Use the Vermont Cheese Trail — keyword: Vermont Cheese Trail
- vermont-makers-you-can-visit.md — Vermont Makers You Can Actually Visit — keyword: Vermont makers you can visit

Existing live short guides in the repos were skipped and not overwritten.

## Review notes

- Some towns appear under both a village name and a town name (for example Manchester and Manchester Center). A later pass can merge those.
- Completeness scores reflect which contact fields were published, not an editorial quality rating.
- Descriptions for well-known places were written by hand; the rest use only verified facts (type, town, published address or website) and original wording. They should still be read before they go live.
- Privacy and legal pages on the live sites still need a legal review, as noted in the earlier audit. This folder does not replace those pages.

When you are ready to put any of this on the sites, say so and it can be imported as a reviewed change. No automatic publish.

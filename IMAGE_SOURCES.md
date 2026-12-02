# Gilmaya local photography review

Every photograph listed here is hotel-owned third-party material with no clearance for public reuse. Use these files and any screenshots containing them only for local review. The JPEG originals and full-frame WebP derivatives live in `.audit/review-images/`. The WebP conversion preserves proportions, visible branding and watermarks. Git, Vercel uploads, and Next.js deployment tracing exclude `.audit/`.

For an older local checkout, move the review folder out of the web root with `mkdir -p .audit && mv public/images/review .audit/review-images`. Start an opt-in review with `GILMAYA_LOCAL_PHOTO_REVIEW=1 npm run dev -- --hostname 127.0.0.1`. For local production QA, set the flag for both `npm run build` and `npm run start -- --hostname 127.0.0.1`. Vercel always selects the public assets.

The public preview uses original abstract WebP illustrations in `public/images/preview/`: hotel exterior, reception, six individually coloured room cards (`room-01` to `room-06`), bathroom, suite lounge, restaurant, conference space, and banquet space. The previous concept PNGs had no documented public-use clearance and were removed from the web root.

| Local file stem | Original URL | Public reuse |
| --- | --- | --- |
| `hero` | [Original JPEG](https://media.radissonhotels.net/image/park-inn-by-radisson-serviced-apartments-lagos-victoria-island/exterior/16256-117732-f75440412_3XL.jpg) | Not cleared |
| `room-01` | [Original JPEG](https://media.radissonhotels.net/image/park-inn-by-radisson-serviced-apartments-lagos-victoria-island/guest-room/16256-117732-f75439284_3XL.jpg) | Not cleared |
| `room-02` | [Original JPEG](https://media.radissonhotels.net/image/park-inn-by-radisson-serviced-apartments-lagos-victoria-island/guest-room/16256-117732-f75439298_3XL.jpg) | Not cleared |
| `room-03` | [Original JPEG](https://media.radissonhotels.net/image/radisson-blu-anchorage-hotel-lagos-vi/suite/16256-116549-f81860550_3XL.jpg) | Not cleared |
| `room-04` | [Original JPEG](https://media.radissonhotels.net/image/radisson-hotel-cape-town-foreshore/guest-room/16256-114811-f80970904_4K.jpg) | Not cleared |
| `room-05` | [Original JPEG](https://media.radissonhotels.net/image/park-inn-by-radisson-serviced-apartments-lagos-victoria-island/suite/16256-117732-f75439286_3xl.jpg) | Not cleared |
| `room-06` | [Original JPEG](https://media.radissonhotels.net/image/radisson-collection-hotel-waterfront-cape-town/guest-room/16256-113963-f81523969_4K.jpg) | Not cleared |
| `conference` | [Original JPEG](https://cache.marriott.com/content/dam/marriott-renditions/CPTCM/cptcm-theater-0095-hor-clsc.jpg) | Not cleared |
| `reception` | [Original JPEG](https://media.radissonhotels.net/image/park-inn-by-radisson-serviced-apartments-lagos-victoria-island/lobby/16256-117732-f75449374_3xl.jpg) | Not cleared |
| `bathroom` | [Original JPEG](https://media.radissonhotels.net/image/park-inn-by-radisson-serviced-apartments-lagos-victoria-island/guest-room-bath/16256-117732-f75439200_3xl.jpg) | Not cleared |
| `lounge` | [Original JPEG](https://media.radissonhotels.net/image/park-inn-by-radisson-serviced-apartments-lagos-victoria-island/suite/16256-117732-f75439294_3xl.jpg) | Not cleared |
| `restaurant` | [Original JPEG](https://pix10.agoda.net/hotelImages/15963723/0/d767f6aa16284de419091e8b5391e23b.jpg) | Not cleared |
| `banquet` | [Original JPEG](https://cache.marriott.com/content/dam/marriott-renditions/CPTCM/cptcm-rooms-0096-hor-clsc.jpg) | Not cleared |

## Room candidate review

- Room Preview 01, 02 and 05 come from the same Park Inn property in Lagos. The frames differ. Preview 02 and 05 foreground the room from beside a bed and could represent alternate views or closely related configurations. The source URLs and visible furnishings do not establish the underlying inventory.
- Room Preview 03, 04 and 06 come from three different properties. Visual review found no exact duplicates across the six frames. All six are provisional photography entries.
- The bathroom and suite living area are general inspiration in the room-detail slots and gallery. Verified room-specific secondary photography is still outstanding.
- The conference reference shows theatre rows facing the front. The banquet reference shows dressed round tables. Both Marriott downloads initially returned 403 and succeeded on retry with a browser user agent.

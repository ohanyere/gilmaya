# Gilmaya original typography baseline

This record documents the pre-experiment public-site typography. The current
site restores those face declarations locally and uses Source Sans 3 for main
navigation links only. The typography experiment switch has been removed.

The public-site baseline uses these exact family stacks.

| Role | Stack |
| --- | --- |
| Body, navigation, controls and select interface headings | `'DM Sans', Arial, sans-serif` |
| General headings, booking numerals and carousel prices | `'Playfair Display', Georgia, serif` |
| Homepage and inner heroes, plus plain page titles | `Georgia, 'Times New Roman', serif` |
| Brand mark and other Georgia roles | `Georgia, serif` |

The original remote stylesheet import was the first line of `app/globals.css`.
Its font faces are now served locally from `app/fonts.css`.

```css
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap');
```

DM Sans requests normal weights 400, 500, 600 and 700. Playfair Display
requests normal 400, 500 and 600, and italic 400 and 500. The site CSS declares
weights 400, 500, 600 and 700, with the original per-element declarations and
inheritance. General headings, booking numerals and carousel prices use 400,
shared buttons use 500, and the guest picker heading uses 600. Georgia,
Times New Roman and Arial are system fonts. The original does not bundle font
files.

Verified against the saved original measurements and captures in
`.audit/typography/original/`, the working source, and the prerendered homepage
with `data-typography="original"`. Git history is unavailable in this checkout.
The earlier production CSS omitted the remote import, and Chromium on this
Linux machine rendered DejaVu Serif and DejaVu Sans. The local font files now
restore the authored webfont families. System fonts still depend on the device.

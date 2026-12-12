# Public regeneration guide and mobile foundation

Route: `/regeneration`. No account or backend access required for the guide and budget calculator. Workspace navigation links to it. The calculator is deterministic, pence-safe, separates loan proceeds from grants, and does not store inputs or make funding recommendations.

The source directory links to official guidance, not APIs or available properties. The LGA, HM Land Registry, Welsh Government and Scottish Government pages were reviewed on 10 December 2026. Check each scheme locally; references are not imported as reviewed funding rules.

The manifest and network-only service worker are a PWA foundation, not a native app or an offline case editor. No service worker cache is created. On connection failure, a generic 503 page replaces navigation. Native Android/iOS packaging, icon review, browser installation and physical device acceptance still need testing. The guide route registers the worker; protected Lovable root and layout files are not modified.

## Acceptance
- Open /regeneration at phone, tablet and desktop widths. Check keyboard focus and screen reader labels, all links, validation and amount calculations.
- Confirm browser installability on target devices; verify service worker never caches account, address, API or document responses.
- The public guide does not enable live referrals, partner dispatch, payment, funding submission or a database migration.
- Verify the actual production domain and published revision before launch.

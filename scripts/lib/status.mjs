// Status colors: error, warning, info and success. Their values live in
// palette/ile-oyo.json under each variant's `status` (checked by
// npm run check); this adds the tinted surface for each. Shared by every
// target that shows status (VS Code, JetBrains, Kate, Typora, CSS).
// Documented in docs/architecture.md under "Status colors".
import { blend, STATUS_BG_ALPHA, STATUS_ROLES } from './palette.mjs';

export { STATUS_ROLES };

// Alpha of a status color laid over bg for a tinted surface (banners, badges,
// alerts), 15%. Defined in palette.mjs, whose checks need it. On its tint each
// status color still reaches 4.5:1 (a palette rule), so it is safe as text
// there; fg stays above 8:1.
export { STATUS_BG_ALPHA };

/** A variant's status colors: { error, errorBg, warning, warningBg, … }. */
export function statusColors(v) {
  const out = {};
  for (const role of STATUS_ROLES) {
    out[role] = v.status[role];
    out[`${role}Bg`] = blend(v.status[role] + STATUS_BG_ALPHA, v.palette.bg);
  }
  return out;
}

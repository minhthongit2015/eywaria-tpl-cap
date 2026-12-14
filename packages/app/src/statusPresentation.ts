import type { StatusMarkTone } from '@eywaria-libs/ui-library';
import type { Status } from '@eywaria-tpl-cap/core';

/**
 * How this product's status vocabulary is presented on screen.
 *
 * Product-specific by construction — `healthy`/`attention`/`blocked` is this
 * app's domain language, not a generic UI concept — so it stays in the entry
 * package. The rendering is still `@eywaria-libs/ui-library`'s `StatusMark`;
 * this only chooses which documented tone and wording a status maps to.
 */
const STATUS_PRESENTATION: Record<Status, { label: string; tone: StatusMarkTone }> = {
  healthy: { label: 'Healthy', tone: 'success' },
  attention: { label: 'Attention', tone: 'warning' },
  blocked: { label: 'Blocked', tone: 'error' },
};

export function statusLabel(status: Status): string {
  return STATUS_PRESENTATION[status].label;
}

export function statusTone(status: Status): StatusMarkTone {
  return STATUS_PRESENTATION[status].tone;
}

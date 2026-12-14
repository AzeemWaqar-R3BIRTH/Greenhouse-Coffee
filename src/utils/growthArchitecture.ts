import type { CoreServiceItem, ServiceId } from '../types/proposal';

export type ArchitectureViewPreset = 'overview' | 'creative' | 'search';

export interface ArchitectureTierMeta {
  id: 'attention' | 'discovery' | 'conversion';
  tierNumber: string;
  title: string;
  commercialRole: string;
  serviceIds: ServiceId[];
}

export interface ServiceConnectionEdge {
  from: ServiceId;
  to: ServiceId;
  isActive: boolean;
}

export const ARCHITECTURE_TIERS: ArchitectureTierMeta[] = [
  {
    id: 'attention',
    tierNumber: 'STAGE 01',
    title: 'Local Attention & Demand',
    commercialRole: 'Reels, visual menu clarity & local Meta radius reach',
    serviceIds: ['reels', 'static_posts', 'performance_marketing'],
  },
  {
    id: 'discovery',
    tierNumber: 'STAGE 02',
    title: 'Trust, Inbox & Search Capture',
    commercialRole: 'Active DM capture, Google Business Profiles & AI search readiness',
    serviceIds: ['social_management', 'seo_local_seo', 'ai_seo_geo'],
  },
  {
    id: 'conversion',
    tierNumber: 'STAGE 03',
    title: 'Website Conversion & Proof',
    commercialRole: 'Direct bookings, Google Maps taps & counter revenue accountability',
    serviceIds: ['website_support', 'analytics_reporting'],
  },
];

export const PRESET_SERVICE_GROUPS: Record<ArchitectureViewPreset, ServiceId[]> = {
  overview: [
    'reels',
    'static_posts',
    'social_management',
    'performance_marketing',
    'seo_local_seo',
    'ai_seo_geo',
    'website_support',
    'analytics_reporting',
  ],
  creative: ['reels', 'static_posts', 'social_management', 'performance_marketing'],
  search: ['seo_local_seo', 'ai_seo_geo', 'website_support', 'analytics_reporting'],
};

/**
 * Computes fixed normalized (0..1000 SVG coordinate space) anchors for all 8 service nodes
 * matching their 3 column x 3 row desktop architecture placement so SVG conduits connect cleanly.
 */
export const DESKTOP_NODE_COORDS: Record<ServiceId, { x: number; y: number }> = {
  reels: { x: 162, y: 175 },
  static_posts: { x: 162, y: 315 },
  performance_marketing: { x: 162, y: 455 },

  social_management: { x: 500, y: 175 },
  seo_local_seo: { x: 500, y: 315 },
  ai_seo_geo: { x: 500, y: 455 },

  website_support: { x: 838, y: 175 },
  analytics_reporting: { x: 838, y: 315 },
};

export const OUTCOME_TERMINAL_COORD = { x: 838, y: 455 };

export function computePresetDefaultService(
  preset: ArchitectureViewPreset,
  currentId: ServiceId
): ServiceId {
  const allowed = PRESET_SERVICE_GROUPS[preset];
  if (allowed.includes(currentId)) {
    return currentId;
  }
  return allowed[0];
}

export function isServiceInPreset(
  preset: ArchitectureViewPreset,
  serviceId: ServiceId
): boolean {
  return PRESET_SERVICE_GROUPS[preset].includes(serviceId);
}

export function buildActiveConnectionEdges(
  services: CoreServiceItem[],
  activeServiceId: ServiceId
): ServiceConnectionEdge[] {
  const activeService = services.find((svc) => svc.id === activeServiceId);
  if (!activeService) return [];

  return activeService.connectedServices.map((targetId) => ({
    from: activeServiceId,
    to: targetId,
    isActive: true,
  }));
}

export interface BoxBounds {
  left: number;
  right: number;
  centerY: number;
}

export function buildBezierConduitPath(
  from: { x: number; y: number } | BoxBounds,
  to: { x: number; y: number } | BoxBounds
): string {
  // Support direct coordinate points for unit checks
  if ('x' in from && 'x' in to) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    if (Math.abs(dx) < 20) {
      const bow = from.x < 500 ? -52 : 52;
      const midY = (from.y + to.y) / 2;
      return `M ${from.x} ${from.y} Q ${from.x + bow} ${midY} ${to.x} ${to.y}`;
    }
    const c1x = from.x + dx * 0.45;
    const c2x = to.x - dx * 0.45;
    const arcLift = Math.abs(dy) < 10 ? -24 : 0;
    return `M ${from.x} ${from.y} C ${c1x} ${from.y + arcLift}, ${c2x} ${to.y + arcLift}, ${to.x} ${to.y}`;
  }

  const fromBox = from as BoxBounds;
  const toBox = to as BoxBounds;
  const dxCenter = (toBox.left + toBox.right) / 2 - (fromBox.left + fromBox.right) / 2;

  // Same column: curve smoothly outward on the outside edge of the card
  if (Math.abs(dxCenter) < 40) {
    const useLeftGutter = fromBox.left < 160;
    const edgeX = useLeftGutter ? fromBox.left : fromBox.right;
    const ctrlOffset = useLeftGutter ? -22 : 22;
    const midY = (fromBox.centerY + toBox.centerY) / 2;
    return `M ${edgeX} ${fromBox.centerY} Q ${edgeX + ctrlOffset} ${midY} ${edgeX} ${toBox.centerY}`;
  }

  // Cross-column: travel cleanly from facing inner edge to inner edge across the gutter
  const goingRight = dxCenter > 0;
  const startX = goingRight ? fromBox.right : fromBox.left;
  const endX = goingRight ? toBox.left : toBox.right;
  const span = Math.abs(endX - startX);
  const c1x = goingRight ? startX + Math.max(24, span * 0.5) : startX - Math.max(24, span * 0.5);
  const c2x = goingRight ? endX - Math.max(24, span * 0.5) : endX + Math.max(24, span * 0.5);
  const sameRow = Math.abs(toBox.centerY - fromBox.centerY) < 12;
  const arcOffset = sameRow ? -18 : 0;
  return `M ${startX} ${fromBox.centerY} C ${c1x} ${fromBox.centerY + arcOffset}, ${c2x} ${toBox.centerY + arcOffset}, ${endX} ${toBox.centerY}`;
}

export function getEdgeEndpoint(from: BoxBounds, to: BoxBounds): { x: number; y: number } {
  const dxCenter = (to.left + to.right) / 2 - (from.left + from.right) / 2;
  if (Math.abs(dxCenter) < 40) {
    return { x: from.left < 160 ? to.left : to.right, y: to.centerY };
  }
  return { x: dxCenter > 0 ? to.left : to.right, y: to.centerY };
}

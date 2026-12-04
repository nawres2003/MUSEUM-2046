import { ROOMS } from "./data.js";

export const PORTALS = ROOMS.map((_, i) => ({ i, side: i % 2 === 0 ? -1 : 1, z: -6 - 11 * Math.floor(i / 2) }));

export function getPortalApproach(portal) {
  return {
    x: portal.side * 3.5,
    z: portal.z + 1.7,
    yaw: portal.side < 0 ? Math.PI / 2 : -Math.PI / 2,
  };
}

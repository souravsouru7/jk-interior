import * as THREE from "three";
import { newLight, type Light } from "../timeline";

/** Values computed once per frame by <Director /> and read by everything else. */
export const live = {
  story: 0,
  time: 0,
  dt: 0,
  light: newLight() as Light,
  lamps: 0,
  sunDir: new THREE.Vector3(0, 1, -1).normalize(),
  model: 0,
  look: new THREE.Vector3(0, 1, 0),
  peel: 0,
  /** 0 locked, 1 wide open. */
  door: 0,
  /** How close the camera is to the name plate, 0 to 1. */
  lean: 0,
  /** Quiz pieces ease in and out on their own clock, 0 to 1. */
  extras: {} as Record<string, number>,
  /** Story position shown behind the opener while everything is drawn once, or null. */
  rehearse: null as number | null,
  /** Jump to the current position instead of easing towards it. */
  snap: true,
};

export type Quality = {
  phone: boolean;
  /** Depth of field and ambient occlusion, for graphics cards with time to spare. */
  rich: boolean;
  /** Pixels drawn per CSS pixel. */
  dpr: number;
};

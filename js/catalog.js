import {HOTSPOTS as original, ROOMS} from './data.js';
import {everyday} from './everyday.js';

export {ROOMS};
export const HOTSPOTS=[...original, ...everyday];

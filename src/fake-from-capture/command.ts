// The command on the project's own folders, with Whatnot's own map.
import { fileURLToPath } from 'node:url';
import { takeUp, type Told } from './take-up';
import { whatnot } from './whatnot';

const at = (folder: string): string => fileURLToPath(new URL(`../../${folder}`, import.meta.url));

export const command = (names: readonly string[]): Told => takeUp({ captures: at('captures'), captured: at('fakes/captured') }, whatnot, names);

import { ART } from '../art';
import { Art } from './Art';

const symbols = `<symbol id="face" viewBox="0 0 12 9">${ART.face}</symbol><symbol id="coin" viewBox="0 0 14 3">${ART.coin}</symbol><symbol id="cointop" viewBox="0 0 14 4">${ART.cointop}</symbol>`;

/** The face and coins appear many times, so they are drawn once here and reused. */
export const Sprites = () => <Art art={symbols} width="0" height="0" viewBox="0 0 1 1" aria-hidden="true" style={{ position: 'absolute' }} />;

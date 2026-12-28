// "Gold Coin" by Aeva, free to use (CC0): https://opengameart.org/node/141037
// It is built into the app's code, so it also plays without internet.
import coin from '../sounds/coin.mp3?inline';

let audio: AudioContext | undefined;
let sound: Promise<AudioBuffer> | undefined;

/** Plays the coin chime. Call it from a tap, or phones keep it silent. A phone that cannot play it just stays quiet. */
export async function chime() {
  try {
    audio ??= new AudioContext();
    const ready = audio.resume(); // must start inside the tap, before any waiting
    sound ??= fetch(coin).then((r) => r.arrayBuffer()).then((bytes) => audio!.decodeAudioData(bytes));
    const [buffer] = await Promise.all([sound, ready]);
    const player = audio.createBufferSource();
    player.buffer = buffer;
    player.connect(audio.destination);
    player.start();
  } catch { /* saving matters more than the sound */ }
}

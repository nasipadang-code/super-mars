// Tokoh yang disentuh berkali-kali: setiap ketukan memberi gerakan berbeda (cekikikan melompat, melambai, berjoget,
// berputar, bersorak). Kalau anak mengetuk sangat cepat berkali-kali, tokohnya pusing lucu, lalu pulih.
import { sfx, speak, pick } from "./audio.js";
import { sparkle } from "./anim.js";

export function tickle(scene, c, kind = "kid"){
  let n = 0, taps = [], lastTalk = -1e9, dizzyUntil = 0;
  const say = line => { if (scene.time.now - lastTalk > 2600){ lastTalk = scene.time.now; speak(line); } };
  const spin = () => {
    const s = c.base;
    sfx.whoosh();
    scene.tweens.chain({ targets: c, tweens: [
      { scaleX: -s, duration: 130, ease: "Sine.easeInOut" }, { scaleX: s, duration: 130, ease: "Sine.easeInOut" },
      { scaleX: -s, duration: 130, ease: "Sine.easeInOut" }, { scaleX: s, duration: 160, ease: "Back.easeOut" }
    ]});
    c.jumping = true; c.setFace("happy");
    const y0 = c.y;
    scene.tweens.add({ targets: c, y: y0 - c.rigH * 0.16, duration: 275, yoyo: true, ease: "Quad.easeOut",
      onComplete: () => { c.y = y0; c.jumping = false; c.setFace(c.restFace); } });
  };
  const kidMoves = [
    () => { sfx.giggle(); c.react("happy"); say(pick(["Hihihi!", "Geli!", "Hore!"])); },
    () => { sfx.chirp(); c.setFace("happy"); c.poseFor("wave", 1300); say(pick(["Halo!", "Hai, teman!"])); scene.time.delayedCall(1300, () => c.active && c.setFace(c.restFace)); },
    () => { sfx.ding(); c.setFace("happy"); c.discoSide = 1; c.poseFor("disco", 380); scene.time.delayedCall(400, () => { if (!c.active) return; c.discoSide = -1; c.poseFor("disco", 380); }); scene.time.delayedCall(800, () => c.active && c.setFace(c.restFace)); },
    () => { spin(); say("Wusss!"); },
    () => { sfx.cheer(); c.setFace("happy"); c.poseFor("cheer", 1100); sparkle(scene, c, 9, true); scene.time.delayedCall(1100, () => c.active && c.setFace(c.restFace)); }
  ];
  const marsMoves = [
    () => { sfx.meow(); c.react("happy"); say(pick(["Meong!", "Halo! Aku Super Mars!"])); },
    () => { sfx.eek(); c.react("wow"); },
    () => { spin(); },
    () => { sfx.meow(); c.wag = 3; c.setFace("happy"); scene.time.delayedCall(1200, () => { if (!c.active) return; c.wag = 1; c.setFace(c.restFace); }); say("Purrr..."); },
    () => { sfx.cheer(); c.react("win"); }
  ];
  const moves = kind === "kid" ? kidMoves : marsMoves;
  return () => {
    const now = scene.time.now;
    if (now < dizzyUntil) return false;
    taps = taps.filter(t => now - t < 2500); taps.push(now);
    if (taps.length >= 6){
      taps = []; dizzyUntil = now + 1400;
      sfx.dizzy(); c.react("oops"); say(pick(["Pusing! Hihi!", "Wah, pusing!"]));
      return true;
    }
    if (c.jumping) return false;
    moves[n++ % moves.length]();
    return true;
  };
}

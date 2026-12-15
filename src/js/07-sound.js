// ---------- sound (8-bit)
var muted=false,ac=null;
function tone(f0,f1,dur,type,vol){if(muted)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type||'square';o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f1,t+dur*.5);o.frequency.linearRampToValueAtTime(f0*.7,t+dur);g.gain.setValueAtTime(vol||.07,t);g.gain.linearRampToValueAtTime(0,t+dur);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+dur+.02)}catch(e){}}
function meow(){var f=500+Math.random()*250;tone(f,f*1.7,.3)}function hiss(){tone(260,180,.3,'sawtooth',.05)}function clink(){tone(1500,2200,.15,'square',.05)}function bang(){tone(110,55,.35,'square',.1)}

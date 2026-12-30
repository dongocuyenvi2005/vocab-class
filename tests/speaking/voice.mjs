// Run with node --test tests/speaking/voice.mjs. No mic, network, or third-party dependencies.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Voice} from '../../speaking/voice.mjs';

function setup(t) {
  t.mock.timers.enable({apis: ['Date', 'setTimeout', 'setInterval']});
  const saved = {};
  function inject(name, value) {
    saved[name] = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, {value, configurable: true, writable: true});
  }
  t.after(() => {
    for (const [key, desc] of Object.entries(saved)) {
      if (desc) Object.defineProperty(globalThis, key, desc);
      else delete globalThis[key];
    }
  });
  const state = {opens: 0, limits: 0, closes: 0, amplitude: 0, tracks: [], texts: [], statuses: [], recognizers: [], levels: []};
  const stream = () => {
    const track = Object.assign(new EventTarget(), {readyState:'live', stop() { this.readyState = 'ended'; }});
    state.tracks.push(track);
    return {getTracks: () => [track], getAudioTracks: () => [track]};
  };
  inject('performance', {now: () => Date.now()});
  inject('navigator', {mediaDevices: {getUserMedia: async () => {
    state.opens++;
    return stream();
  }}});
  inject('MediaRecorder', class {
    static isTypeSupported(type) { return type === 'audio/mp4'; }
    constructor(stream, {mimeType}) { this.mimeType = mimeType; this.state = 'inactive'; }
    start() { this.state = 'recording'; }
    stop() {
      this.state = 'inactive';
      queueMicrotask(() => {
        this.ondataavailable({data: new Blob(['audio'], {type: this.mimeType})});
        this.onstop();
      });
    }
  });
  inject('SpeechRecognition', class {
    start() { state.recognizers.push(this); }
    result(...phrases) { this.onresult({results: phrases.map(transcript => [{transcript}])}); }
    stop() { queueMicrotask(() => this.onend()); }
    abort() { this.onend(); }
  });
  inject('AudioContext', class {
    state = 'running';
    createMediaStreamSource() { return {connect() {}, disconnect() {}}; }
    createAnalyser() {
      return {getFloatTimeDomainData(samples) {
        for (let i = 0; i < samples.length; i++) samples[i] = (i % 2 ? 1 : -1) * state.amplitude;
      }};
    }
    async close() { state.closes++; }
  });
  const voice = new Voice({
    onText: s => state.texts.push(s),
    onStatus: s => state.statuses.push(s),
    onLevel: (...args) => state.levels.push(args),
    onLimit: () => state.limits++
  });
  function tick(ms, amplitude = 0) {
    state.amplitude = amplitude;
    for (let i = 0; i < ms; i += 25) t.mock.timers.tick(25);
  }
  return {voice, state, tick, stream};
}

test('measures onset, excludes clicks and boundary silence, counts long gaps only', async t => {
  const {voice, state, tick} = setup(t);
  await voice.prepare();
  await voice.start();
  tick(500); tick(25, .5); tick(700);
  tick(600, .12); tick(350); tick(250, .05); tick(1300); tick(400, .02); tick(1200);
  const [stt] = state.recognizers;
  stt.result(' I play ');
  stt.result(' I play badminton.', ' For fun. ');
  const result = await voice.stop();
  assert.equal(result.durationMs, 5325);
  assert.equal(result.latencyMs, 1250);
  assert.equal(result.speechMs, 1175);
  assert.equal(result.pauses, 1);
  assert.equal(result.text, 'I play badminton. For fun.');
  assert.equal(result.blob.type, 'audio/mp4');
  assert.equal(await result.blob.text(), 'audio');
  assert.equal(state.levels.at(-1)[2], true);
  assert.ok(state.levels.every(([level]) => level >= 0 && level <= 1));
  assert.equal(await voice.stop(), result);
  voice.release();
  assert.equal(state.tracks[0].readyState, 'ended');
});

test('same mic, independent takes, late results ignored even after cancellation', async t => {
  const {voice, state, tick} = setup(t);
  await Promise.all([voice.prepare(), voice.prepare()]);
  await voice.start();
  const old = state.recognizers[0];
  old.result('Old reply');
  tick(400, .08);
  const stopping = voice.stop();
  voice.cancel();
  assert.equal((await stopping).blob, null);
  await voice.prepare();
  await voice.start();
  old.result('Stale!');
  old.onend();
  tick(700);
  assert.equal(state.texts.at(-1), '');
  assert.equal(state.opens, 1);
  assert.equal(state.recognizers.length, 2);
  const result = await voice.stop();
  assert.equal(result.text, '');
  assert.equal(result.latencyMs, null);
  assert.equal(result.speechMs, 0);
  assert.equal(result.pauses, 0);
  voice.release();
});

test('automatic 60-second stop is idempotent and works with transcription disabled', async t => {
  const {voice, state, tick} = setup(t);
  voice.transcribe = false;
  await voice.start();
  tick(61200, .04);
  assert.equal(state.recognizers.length, 0);
  assert.equal(state.limits, 1);
  assert.equal((await voice.stop()).durationMs, 60000);
  voice.release();
});

test('browser STT restart preserves words, network failure still yields audio', async t => {
  const {voice, state, tick} = setup(t);
  await voice.start();
  state.recognizers[0].result('Bike rides');
  state.recognizers[0].onend();
  tick(400);
  state.recognizers[1].result('at weekends.');
  state.recognizers[1].onerror({error: 'network'});
  state.recognizers[1].onend();
  tick(500);
  assert.equal(state.recognizers.length, 2);
  const result = await voice.stop();
  assert.equal(result.text, 'Bike rides at weekends.');
  assert.ok(result.blob.size > 0);
  voice.release();
});

test('permission denied, stale prompt after release, clean retry', async t => {
  const {voice, state, stream} = setup(t);
  navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('Denied', 'NotAllowedError'); };
  await assert.rejects(voice.prepare(), /quyền/);
  let allow;
  navigator.mediaDevices.getUserMedia = () => new Promise(resolve => { allow = resolve; });
  const waiting = voice.prepare();
  await Promise.resolve();
  voice.release();
  allow(stream());
  await assert.rejects(waiting, {name: 'AbortError'});
  assert.equal(state.tracks[0].readyState, 'ended');
  navigator.mediaDevices.getUserMedia = async () => stream();
  await voice.start();
  assert.equal(state.tracks[1].readyState, 'live');
  voice.release();
  assert.equal(state.tracks[1].readyState, 'ended');
  assert.equal(state.closes, 3);
});

test('synchronous mic rejection can be retried, a cancelled request never accesses the mic', async t => {
  const {voice, state, stream} = setup(t);
  navigator.mediaDevices.getUserMedia = () => { throw new DOMException('Permission', 'SecurityError'); };
  await assert.rejects(voice.prepare(), /quyền/);
  navigator.mediaDevices.getUserMedia = async () => stream();
  const pending = voice.prepare();
  voice.cancel();
  await assert.rejects(pending, {name:'AbortError'});
  assert.equal(state.tracks.length, 0);
  await voice.start();
  assert.equal(state.tracks.length, 1);
  voice.release();
});

test('unsupported APIs and device unplug work without false timings', async t => {
  const {voice, state, tick} = setup(t);
  globalThis.SpeechRecognition = undefined;
  globalThis.AudioContext = undefined;
  assert.equal(voice.supportsSTT, false);
  await voice.start();
  tick(250, .1);
  state.tracks[0].stop();
  state.tracks[0].dispatchEvent(new Event('ended'));
  const result = await voice.stop();
  assert.equal(state.limits, 1);
  assert.equal(result.latencyMs, null);
  assert.equal(result.durationMs, 250);
  voice.release();
  globalThis.MediaRecorder = undefined;
  await assert.rejects(voice.prepare(), /ghi âm/);
});

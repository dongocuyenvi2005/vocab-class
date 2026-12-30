// Recording and timing stay on this device. Native speech recognition is optional
// and may use the browser vendor's online service.
const noop = () => {};
const empty = () => ({blob: null, text: '', durationMs: 0, latencyMs: null, pauses: 0, speechMs: 0});
const abort = () => new DOMException('Đã hủy ghi âm.', 'AbortError');
const live = stream => stream?.getAudioTracks().some(track => track.readyState === 'live');
const stopTracks = stream => stream?.getTracks().forEach(track => track.stop());
const recognitionAPI = () => globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
const manual = 'Chưa chép được lời nói. Hãy nghe lại và nhập câu trả lời.';

function micError(error) {
  switch (error?.name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return new Error('Chưa có quyền dùng mic. Cho phép dùng mic trong cài đặt trang rồi thử lại.');
    case 'NotFoundError':
    case 'OverconstrainedError':
      return new Error('Không tìm thấy mic. Kiểm tra kết nối mic rồi thử lại.');
    default:
      return new Error('Không mở được mic. Hãy kiểm tra thiết bị và đóng các ứng dụng đang dùng mic.');
  }
}

function recorderFor(stream) {
  const types = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'];
  for (const mimeType of types) {
    try {
      if (MediaRecorder.isTypeSupported?.(mimeType)) return new MediaRecorder(stream, {mimeType});
    } catch { /* Try the next format, then the browser default. */ }
  }
  return new MediaRecorder(stream);
}

// Require a sustained onset, so a click alone doesn't count. Count a gap only
// once speech resumes. Warm-up and trailing silence never count as pauses.
function meter(analyser) {
  const samples = analyser && new Float32Array(analyser.fftSize);
  let floor = 0.003, candidate = null, last = null;
  const stats = {latencyMs: null, pauses: 0, speechMs: 0};
  function poll(ms) {
    if (!samples) return 0;
    analyser.getFloatTimeDomainData(samples);
    let sum = 0, squares = 0;
    for (const x of samples) { sum += x; squares += x * x; }
    const power = squares / samples.length - (sum / samples.length) ** 2;
    const rms = Math.sqrt(Math.max(0, power));
    const threshold = Math.max(0.009, Math.min(0.05, floor * 2.8));
    if (rms < threshold) {
      floor += (rms - floor) * (rms < floor ? 0.12 : 0.025);
      candidate = null;
    } else if (last !== null && ms - last <= 120) {
      stats.speechMs += ms - last;
      last = ms;
    } else {
      candidate ??= ms;
      if (ms - candidate >= 60) {
        stats.latencyMs ??= candidate;
        if (last !== null && candidate - last >= 1000) stats.pauses++;
        stats.speechMs += ms - candidate;
        last = ms;
        candidate = null;
      }
    }
    return Math.min(1, rms * 8);
  }
  return {poll, stats};
}

function deferred() {
  let done;
  const promise = new Promise(resolve => { done = resolve; });
  return {promise, done};
}

// One recognizer per take, isolated from late results of earlier questions.
function transcribe(take, voice) {
  const API = recognitionAPI();
  if (!voice.transcribe || !API) {
    if (voice.transcribe) voice.onStatus('Trình duyệt chưa hỗ trợ chép lời. Hãy nghe lại và nhập câu trả lời.');
    take.words.done();
    return;
  }
  let failed = false, retries = 0;
  function listen() {
    if (take.closed || take.stopping || voice.take !== take) return;
    const prefix = take.text;
    let recognition;
    const current = () => voice.take === take && take.recognition === recognition && !take.closed;
    try {
      recognition = take.recognition = new API();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognition.onresult = event => {
        if (!current()) return;
        const parts = [prefix];
        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i][0]?.transcript?.trim();
          if (result) parts.push(result);
        }
        take.text = parts.filter(Boolean).join(' ');
        voice.onText(take.text);
      };
      recognition.onerror = event => {
        if (!current() || take.stopping) return;
        if (event.error !== 'no-speech') {
          failed = true;
          voice.onStatus('Chép lời tự động bị gián đoạn. Vẫn có thể nghe và sửa lời sau khi ghi.');
        }
      };
      recognition.onend = () => {
        if (!current()) return;
        take.recognition = null;
        // Some mobile browsers end a continuous recognition after one phrase.
        if (!take.stopping && !failed && retries++ < 2) {
          take.restart = setTimeout(listen, 200);
        } else {
          if (!take.stopping && !failed) voice.onStatus('Chép lời đã dừng. Hãy kiểm tra lại khi ghi xong.');
          take.words.done();
        }
      };
      recognition.start();
    } catch {
      take.recognition = null;
      take.words.done();
      voice.onStatus('Không bật được chép lời. Hãy nghe lại và nhập câu trả lời.');
    }
  }
  listen();
}

function stopMonitoring(take) {
  clearInterval(take.poll);
  clearTimeout(take.limit);
  clearTimeout(take.restart);
  take.track.removeEventListener('ended', take.expire);
}

function closeTake(take) {
  take.closed = true;
  stopMonitoring(take);
  clearTimeout(take.timeout);
  try { take.recognition?.abort(); } catch { /* Already stopped. */ }
  if (take.recorder.state !== 'inactive') {
    try { take.recorder.stop(); } catch { /* Device disconnected. */ }
  }
  take.words.done();
  take.audio.done();
}

export class Voice {
  constructor({onLevel = noop, onText = noop, onStatus = noop, onLimit = noop, transcribe = true} = {}) {
    Object.assign(this, {onLevel, onText, onStatus, onLimit, transcribe});
    this.generation = 0;
  }

  get supportsSTT() { return Boolean(recognitionAPI()); }

  async prepare() {
    if (!navigator.mediaDevices?.getUserMedia || !globalThis.MediaRecorder) {
      throw new Error('Không ghi âm được ở đây. Hãy mở trang HTTPS bằng Chrome hoặc Safari mới.');
    }
    if (live(this.stream)) {
      this.resume();
      return;
    }
    if (this.pending) return this.pending;
    this.release();
    const generation = this.generation;
    // Unlock the audio context in the user gesture, before the permission prompt.
    try {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
      this.context = new Audio();
      this.resume();
    } catch { /* The recorder can work without a level meter. */ }
    // Assign the promise before getUserMedia, which can throw synchronously in
    // embedded pages. A failed prompt must not leave future retries stuck.
    this.pending = Promise.resolve().then(() => this.open(generation));
    try {
      await this.pending;
    } finally {
      if (generation === this.generation) this.pending = null;
    }
  }

  resume() {
    if (this.context?.state === 'suspended' || this.context?.state === 'interrupted') {
      this.context.resume().catch(noop);
    }
  }

  async open(generation) {
    if (generation !== this.generation) throw abort();
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true}
      });
    } catch (error) {
      if (generation !== this.generation) throw abort();
      this.release();
      throw micError(error);
    }
    if (generation !== this.generation || !live(stream)) {
      stopTracks(stream);
      if (generation !== this.generation) throw abort();
      this.release();
      throw micError();
    }
    this.stream = stream;
    try {
      this.resume();
      this.source = this.context.createMediaStreamSource(stream);
      const analyser = this.context.createAnalyser();
      analyser.fftSize = 2048;
      this.source.connect(analyser);
      if (analyser.getFloatTimeDomainData) this.analyser = analyser;
    } catch { /* Skip timing estimates if Web Audio is unavailable. */ }
  }

  async start() {
    if (!live(this.stream)) await this.prepare();
    if (!live(this.stream)) throw abort();
    this.cancel();
    this.resume();
    let recorder;
    try { recorder = recorderFor(this.stream); }
    catch { throw new Error('Trình duyệt không hỗ trợ định dạng ghi âm.'); }

    const track = this.stream.getAudioTracks().find(track => track.readyState === 'live');
    const level = meter(this.analyser);
    const take = this.take = {
      recorder, track, level, chunks: [], text: '', audio: deferred(), words: deferred(),
      started: performance.now()
    };
    const active = () => this.take === take && !take.stopping && !take.closed;
    take.expire = () => {
      if (!active()) return;
      this.stop();
      this.onLimit();
    };
    recorder.ondataavailable = event => {
      if (!take.closed && event.data?.size) take.chunks.push(event.data);
    };
    recorder.onstop = () => {
      take.audio.done();
      if (active()) {
        this.onStatus('Mic đã ngắt. Hãy kiểm tra bản ghi.');
        take.expire();
      }
    };
    recorder.onerror = () => {
      if (active()) {
        this.onStatus('Ghi âm bị gián đoạn. Hãy kiểm tra mic.');
        take.expire();
      }
    };
    try { recorder.start(); }
    catch { this.cancel(); throw new Error('Chưa bắt đầu ghi được. Hãy thử lại hoặc nhập câu trả lời.'); }

    track.addEventListener('ended', take.expire);
    take.limit = setTimeout(take.expire, 60000);
    take.poll = setInterval(() => {
      if (!active()) return;
      const elapsed = Math.round(performance.now() - take.started);
      if (elapsed >= 60000) return take.expire();
      const value = this.context?.state === 'running' ? level.poll(elapsed) : 0;
      this.onLevel(value, elapsed, level.stats.latencyMs !== null);
    }, 25);
    this.onText('');
    if (!this.analyser) this.onStatus('Trình duyệt chưa hỗ trợ đo thời gian phản xạ.');
    transcribe(take, this);
  }

  stop() {
    const take = this.take;
    if (!take) return Promise.resolve(empty());
    if (take.stopping) return take.stopping;
    take.stopping = Promise.resolve().then(() => this.finish(take));
    take.duration = Math.round(performance.now() - take.started);
    stopMonitoring(take);
    return take.stopping;
  }

  async finish(take) {
    if (take.closed) return empty();
    try { if (take.recorder.state !== 'inactive') take.recorder.stop(); }
    catch { take.audio.done(); }
    try {
      if (take.recognition) take.recognition.stop();
      else take.words.done();
    } catch { take.words.done(); }

    // Wait for the last recorder chunk and the final transcript, with a bound
    // for recognition services that don't fire an end event after disconnecting.
    await Promise.race([
      Promise.all([take.audio.promise, take.words.promise]),
      new Promise(resolve => { take.timeout = setTimeout(resolve, 1800); })
    ]);
    if (take.closed || this.take !== take) return empty();
    closeTake(take);
    const type = take.chunks[0]?.type || take.recorder.mimeType;
    const blob = take.chunks.length ? new Blob(take.chunks, {type}) : null;
    take.chunks.length = 0;
    if (!blob) this.onStatus('Không có âm thanh để phát lại. Hãy thử ghi lại hoặc nhập câu trả lời.');
    else if (!take.text && this.transcribe) this.onStatus(manual);
    return {blob, text: take.text, durationMs: take.duration, ...take.level.stats};
  }

  cancel() {
    if (this.pending) {
      this.generation++;
      this.pending = null;
      if (!this.stream) {
        this.context?.close().catch(noop);
        this.context = null;
      }
    }
    const take = this.take;
    this.take = null;
    if (take && !take.closed) closeTake(take);
  }

  release() {
    this.cancel();
    this.generation++;
    stopTracks(this.stream);
    this.source?.disconnect();
    this.context?.close().catch(noop);
    this.stream = this.source = this.analyser = this.context = null;
  }
}

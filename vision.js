import { FaceLandmarker, FilesetResolver } from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.0.1/vision_bundle.mjs';

const WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.0.1/wasm';
const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

const DETECT_EVERY_MS = 50;   // ~20 fps: inference is the expensive part, keep it throttled
const BLINK_RATIO = 0.2;      // eye height ÷ eye width below this = eye closed (tune at rehearsal)

const OPTIONS = {
  runningMode: 'VIDEO',
  numFaces: 1,
  outputFaceBlendshapes: true,
};

// Landmark indices on MediaPipe's 478-point face mesh (the iris points are 468–477).
const EYES = [
  { top: 159, bottom: 145, outer: 33, inner: 133, iris: 468 },
  { top: 386, bottom: 374, outer: 263, inner: 362, iris: 473 },
];

export class VisionTracker {
  constructor(video, canvas) {
    this.video = video;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.faceVisible = false;
    this.blendshapes = [];        // [{ categoryName, score }] × 52, empty until enabled
    this.simulateAnomaly = false; // Shift+F stage fallback
    this.resetMetrics();
  }

  async init() {
    const fileset = await FilesetResolver.forVisionTasks(WASM_URL);
    const create = (delegate) => FaceLandmarker.createFromOptions(fileset, {
      ...OPTIONS,
      baseOptions: { modelAssetPath: MODEL_URL, delegate },
    });
    // GPU first; CPU fallback is slower but still fully on-device.
    this.landmarker = await create('GPU').catch(() => create('CPU'));
  }

  start() {
    this.canvas.width = this.video.videoWidth;
    this.canvas.height = this.video.videoHeight;
    this.lastDetect = 0;
    const loop = () => {
      this.detect();
      requestAnimationFrame(loop);
    };
    loop();
  }

  detect() {
    const now = performance.now();
    if (this.video.readyState < 2 || now - this.lastDetect < DETECT_EVERY_MS) return;
    this.lastDetect = now;

    const { faceLandmarks, faceBlendshapes } = this.landmarker.detectForVideo(this.video, now);
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.faceVisible = faceLandmarks.length > 0;
    if (!this.faceVisible) return;

    // Landmarks are normalized 0–1 per axis; convert to pixels so ratios mean something.
    const points = faceLandmarks[0].map(({ x, y }) => ({ x: x * this.canvas.width, y: y * this.canvas.height }));
    this.blendshapes = faceBlendshapes?.[0]?.categories ?? [];
    this.drawMesh(points);
    this.measure(points);
  }

  measure(points) {
    const dist = (a, b) => Math.hypot(points[a].x - points[b].x, points[a].y - points[b].y);

    // Blink: eye height ÷ eye width ("eye aspect ratio"), averaged over both eyes.
    const ratio = EYES.reduce((sum, e) => sum + dist(e.top, e.bottom) / dist(e.outer, e.inner), 0) / EYES.length;
    const closed = ratio < BLINK_RATIO;
    if (closed && !this.eyeClosed) this.blinks++;
    this.eyeClosed = closed;

    // Gaze: how far the iris sits from the eye's centre, as % of half the eye width.
    const gaze = EYES.reduce((sum, e) => {
      const centre = (points[e.outer].x + points[e.inner].x) / 2;
      return sum + Math.abs(points[e.iris].x - centre) / (dist(e.outer, e.inner) / 2);
    }, 0) / EYES.length * 100;
    this.gazeSum += gaze;
    this.samples++;

    const smile = this.score('mouthSmileLeft', 'mouthSmileRight');
    this.smilePeak = Math.max(this.smilePeak, smile);

    // All 52 muscles, summed, so the window's average activation can go into the case file.
    for (const { categoryName, score } of this.blendshapes) {
      this.muscleSum[categoryName] = (this.muscleSum[categoryName] ?? 0) + score;
    }
  }

  score(...names) {
    const found = this.blendshapes.filter(b => names.includes(b.categoryName));
    return found.length ? found.reduce((sum, b) => sum + b.score, 0) / found.length : 0;
  }

  drawMesh(points) {
    this.ctx.fillStyle = 'rgba(0, 255, 204, 0.7)';
    for (const { x, y } of points) {
      this.ctx.fillRect(x - 1, y - 1, 2, 2);
    }
  }

  // Everything since the last resetMetrics(): one calibration, or one answer.
  getSnapshot() {
    const minutes = Math.max(1 / 60, (performance.now() - this.windowStart) / 60000);
    const snapshot = {
      faceVisible: this.faceVisible,
      blinks: this.blinks,
      blinkRate: this.blinks / minutes,
      gaze: this.samples ? this.gazeSum / this.samples : 0,
      smile: this.smilePeak,
      muscles: Object.fromEntries(Object.entries(this.muscleSum).map(([name, sum]) => [name, sum / this.samples])),
      simulated: false,
    };
    if (!this.simulateAnomaly) return snapshot;
    return { ...snapshot, faceVisible: true, blinkRate: snapshot.blinkRate + 30, gaze: snapshot.gaze + 30, simulated: true };
  }

  resetMetrics() {
    this.windowStart = performance.now();
    this.blinks = 0;
    this.eyeClosed = false;
    this.gazeSum = 0;
    this.samples = 0;
    this.smilePeak = 0;
    this.muscleSum = {}; // { browInnerUp: 12.4, … }, empty while blendshapes are off
  }
}

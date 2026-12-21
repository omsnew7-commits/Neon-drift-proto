import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GHOST_SAMPLE_INTERVAL,
  computeGhostDelta,
  createGhostRecorder,
  findGhostTimeAtProgress,
  lerpAngle,
  parseGhostStore,
  sampleGhostFrame,
  serializeGhostStore,
  shouldReplaceGhost,
} from './ghostReplay.ts';

test('lerpAngle wraps cleanly across +/- PI boundary', () => {
  const a = Math.PI - 0.1;
  const b = -Math.PI + 0.1;
  const mid = lerpAngle(a, b, 0.5);
  assert.ok(Math.abs(Math.abs(mid) - Math.PI) < 0.02, `Expected near +/-PI, got ${mid}`);
});

test('createGhostRecorder samples at configured interval and finalizes lap', () => {
  const rec = createGhostRecorder(GHOST_SAMPLE_INTERVAL, 100);
  rec.startLap('Synthwave city', 'super');
  rec.record(0, 100, 200, 0, 0, 0);
  // Too soon -> skipped
  rec.record(0.03, 105, 200, 0, 0, 1);
  // Past interval -> recorded
  rec.record(0.1, 120, 205, 0.1, 2, 4);
  rec.record(0.2, 140, 212, 0.2, 0, 8);
  assert.equal(rec.getFrameCount(), 3);

  const done = rec.finishLap(0.26, 155, 220, 0.25, 0, 11, 123456);
  assert.ok(done);
  assert.equal(done.trackName, 'Synthwave city');
  assert.equal(done.carType, 'super');
  assert.equal(done.lapTime, 0.26);
  assert.equal(done.frames.length, 4);
  assert.equal(done.recordedAt, 123456);
  // Recorder resets after finish
  assert.equal(rec.getFrameCount(), 0);
});

test('sampleGhostFrame interpolates position, altitude, progress, and angle', () => {
  const rec = createGhostRecorder(0.1, 50);
  rec.startLap('Toxic harbor', 'coupe');
  rec.record(0, 0, 0, Math.PI - 0.2, 0, 0);
  rec.record(1, 100, 50, -Math.PI + 0.2, 20, 40);
  const ghost = rec.finishLap(2, 200, 100, -Math.PI + 0.4, 0, 80, 1);
  assert.ok(ghost);

  const mid = sampleGhostFrame(ghost, 0.5);
  assert.ok(mid);
  assert.equal(mid.x, 50);
  assert.equal(mid.y, 25);
  assert.equal(mid.alt, 10);
  assert.equal(mid.prog, 20);
  assert.equal(mid.finished, false);
  assert.ok(Math.abs(Math.abs(mid.a) - Math.PI) < 0.05);

  const end = sampleGhostFrame(ghost, 5.0);
  assert.ok(end);
  assert.equal(end.x, 200);
  assert.equal(end.finished, true);
  assert.equal(end.progressRatio, 1);
});

test('shouldReplaceGhost only replaces when candidate lap is faster and valid', () => {
  const slowRec = createGhostRecorder(0.1, 50);
  slowRec.startLap('Aurora ice', 'coupe');
  slowRec.record(0, 0, 0, 0, 0, 0);
  const slow = slowRec.finishLap(25, 100, 0, 0, 0, 100);

  const fastRec = createGhostRecorder(0.1, 50);
  fastRec.startLap('Aurora ice', 'f1');
  fastRec.record(0, 0, 0, 0, 0, 0);
  const fast = fastRec.finishLap(22.4, 100, 0, 0, 0, 100);

  assert.equal(shouldReplaceGhost(null, slow), true);
  assert.equal(shouldReplaceGhost(slow, fast), true);
  assert.equal(shouldReplaceGhost(fast, slow), false);
  assert.equal(shouldReplaceGhost(fast, null), false);
});

test('computeGhostDelta reports ahead/behind split times from progress', () => {
  const rec = createGhostRecorder(0.1, 50);
  rec.startLap('Mono grid', 'coupe');
  rec.record(0, 0, 0, 0, 0, 0);
  rec.record(10, 100, 0, 0, 0, 100);
  const ghost = rec.finishLap(20, 200, 0, 0, 0, 200);
  assert.ok(ghost);

  assert.equal(findGhostTimeAtProgress(ghost, 50), 5);
  const ahead = computeGhostDelta(ghost, 4.2, 50);
  assert.ok(ahead);
  assert.equal(ahead.ahead, true);
  assert.equal(ahead.label, '-0.80s');

  const behind = computeGhostDelta(ghost, 6.35, 50);
  assert.ok(behind);
  assert.equal(behind.ahead, false);
  assert.equal(behind.label, '+1.35s');
});

test('serializeGhostStore and parseGhostStore drop corrupted entries safely', () => {
  const rec = createGhostRecorder(0.1, 50);
  rec.startLap('Desert dusk', 'bike');
  rec.record(0, 0, 0, 0, 0, 0);
  const ghost = rec.finishLap(18.5, 50, 50, 0.4, 0, 60);
  assert.ok(ghost);

  const raw = serializeGhostStore({ 'Desert dusk': ghost });
  const parsed = parseGhostStore(raw);
  assert.equal(parsed['Desert dusk'].lapTime, 18.5);
  assert.deepEqual(parseGhostStore('{not-json'), {});
  assert.deepEqual(parseGhostStore(JSON.stringify({ bad: { lapTime: -1, frames: [] } })), {});
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHORD_PROGRESSIONS,
  getProgressionById,
  getStepDurationSec,
  getSynthStepEvent,
  midiToFreq,
} from './synthMusic';

test('midiToFreq converts A4 and octave relationships accurately', () => {
  assert.ok(Math.abs(midiToFreq(69) - 440) < 1e-6);
  assert.ok(Math.abs(midiToFreq(57) - 220) < 1e-6);
  assert.ok(Math.abs(midiToFreq(81) - 880) < 1e-6);
});

test('all selectable chord progressions have 4 chords and valid tempos', () => {
  assert.ok(CHORD_PROGRESSIONS.length >= 4);
  for (const prog of CHORD_PROGRESSIONS) {
    assert.equal(prog.chords.length, 4);
    assert.ok(prog.bpm >= 95 && prog.bpm <= 135);
    assert.ok(getStepDurationSec(prog.bpm) > 0.08);
  }
  assert.equal(getProgressionById('unknown').id, CHORD_PROGRESSIONS[0].id);
});

test('step sequencer generates four-on-the-floor kick, 2&4 snare, bar pad trigger, and distinct chord frequencies', () => {
  const s0 = getSynthStepEvent('nightcall', 0);
  assert.equal(s0.barIndex, 0);
  assert.equal(s0.stepInBar, 0);
  assert.equal(s0.kick, true);
  assert.equal(s0.snare, false);
  assert.equal(s0.triggerPad, true);

  const s4 = getSynthStepEvent('nightcall', 4);
  assert.equal(s4.kick, true);
  assert.equal(s4.snare, true);
  assert.equal(s4.triggerPad, false);

  const bar2 = getSynthStepEvent('nightcall', 16);
  assert.equal(bar2.barIndex, 1);
  assert.equal(bar2.triggerPad, true);
  assert.notEqual(bar2.bassFreq, s0.bassFreq);

  const wrap = getSynthStepEvent('horizon', 64);
  const start = getSynthStepEvent('horizon', 0);
  assert.deepEqual(wrap, start);
});

test('Cyberpunk Overdrive preset provides upbeat arpeggio tempo and dynamic cyberpunk bassline', () => {
  const overdrive = getProgressionById('overdrive');
  assert.equal(overdrive.id, 'overdrive');
  assert.ok(overdrive.bpm >= 128);
  assert.equal(overdrive.bassStyle, 'cyberpunk');

  const bassNotes = new Set<number>();
  const arpNotes = new Set<number>();
  for (let step = 0; step < 16; step++) {
    const ev = getSynthStepEvent('overdrive', step);
    assert.equal(ev.bassStyle, 'cyberpunk');
    bassNotes.add(Math.round(ev.bassFreq * 100));
    arpNotes.add(Math.round(ev.arpFreq * 100));
  }
  assert.ok(bassNotes.size >= 4);
  assert.ok(arpNotes.size >= 4);
});

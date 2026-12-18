import test from 'node:test';
import assert from 'node:assert/strict';
import { createCameraRigState, updateDynamicIsoCamera } from './cameraRig';

test('dynamic camera zooms out and widens FOV as speed and drift increase', () => {
  const idle = createCameraRigState(0, 500, 500);
  const fast = createCameraRigState(0, 500, 500);

  for (let i = 0; i < 60; i++) {
    updateDynamicIsoCamera(
      {
        mode: 'isoFollow',
        px: 500,
        py: 500,
        alt: 0,
        vx: 2,
        vy: 0,
        headingRad: 0,
        slipRatio: 0,
        driftDir: 0,
        steer: 0,
        isPowerActive: false,
        isBoosting: false,
        isPortrait: false,
        dt: 0.016,
      },
      idle
    );
    updateDynamicIsoCamera(
      {
        mode: 'isoFollow',
        px: 500,
        py: 500,
        alt: 0,
        vx: 16,
        vy: 0,
        headingRad: 0,
        slipRatio: 0.85,
        driftDir: 1,
        steer: 0.7,
        isPowerActive: true,
        isBoosting: true,
        isPortrait: false,
        dt: 0.016,
      },
      fast
    );
  }

  assert.ok(fast.dist > idle.dist + 70, `expected fast/drift dist (${fast.dist}) > idle (${idle.dist})`);
  assert.ok(fast.fov > idle.fov + 7, `expected fast/drift fov (${fast.fov}) > idle (${idle.fov})`);
});

test('dynamic camera rotates yaw and roll tilt dynamically during drifts in both follow and fixed modes', () => {
  const followRight = createCameraRigState(0, 100, 100);
  const followLeft = createCameraRigState(0, 100, 100);
  const fixedDrift = createCameraRigState(0, 100, 100);

  for (let i = 0; i < 45; i++) {
    updateDynamicIsoCamera(
      {
        mode: 'isoFollow',
        px: 100,
        py: 100,
        alt: 0,
        vx: 12,
        vy: 0,
        headingRad: 0,
        slipRatio: 0.9,
        driftDir: 1,
        steer: 0.8,
        isPowerActive: false,
        isBoosting: false,
        isPortrait: false,
        dt: 0.016,
      },
      followRight
    );
    updateDynamicIsoCamera(
      {
        mode: 'isoFollow',
        px: 100,
        py: 100,
        alt: 0,
        vx: 12,
        vy: 0,
        headingRad: 0,
        slipRatio: 0.9,
        driftDir: -1,
        steer: -0.8,
        isPowerActive: false,
        isBoosting: false,
        isPortrait: false,
        dt: 0.016,
      },
      followLeft
    );
    updateDynamicIsoCamera(
      {
        mode: 'isoFixed',
        px: 100,
        py: 100,
        alt: 0,
        vx: 12,
        vy: 0,
        headingRad: 0,
        slipRatio: 0.9,
        driftDir: 1,
        steer: 0.8,
        isPowerActive: false,
        isBoosting: false,
        isPortrait: false,
        dt: 0.016,
      },
      fixedDrift
    );
  }

  assert.ok(followRight.tilt > 0.1);
  assert.ok(followLeft.tilt < -0.1);
  assert.notEqual(Math.sign(followRight.yawOffset), Math.sign(followLeft.yawOffset));
  assert.ok(Math.abs(fixedDrift.yawOffset) > 0.12, 'isoFixed should dynamically rotate into drifts');
});

import { describe, expect, it } from 'vitest';
import { eywarianId } from '@eywaria/eywarian-core';
import { nativeCoreAPI } from '@eywaria-tpl-cap/core';
import {
  nativeEywarianAPI,
  nativeEywarianDef,
  nativeEywarianRuntimeSummary,
} from '@eywaria-tpl-cap/eywarian';

describe('nativeEywarian definition', () => {
  it('should declare a stable id and a described identity', () => {
    expect(nativeEywarianDef.id).toBe(eywarianId(nativeEywarianRuntimeSummary.id));
    expect(nativeEywarianDef.info.name).toBeTruthy();
    expect(nativeEywarianDef.info.description).toBeTruthy();
  });

  it('should expose core capabilities through the API the server is handed', () => {
    expect(nativeEywarianDef.api).toBe(nativeEywarianAPI);
    expect(nativeEywarianAPI.core.ping()).toBe('pong');
  });

  it('should serve the server the one core instance the UI renders from', () => {
    /*
      `materializeAPI` copies each callable into an own enumerable property -- which is what lets
      the api cross LiteRPC at all, since `JSON.stringify` never looks at a prototype -- so
      `toBe(nativeCoreAPI)` no longer holds and cannot be restored: a copy is not the original, and
      neither would a Proxy be.

      What it copies are functions **bound to the original owner**, so the guarantee survives: the
      published api reads the shared instance's state. `bootedAt` is that instance's only
      per-instance state, so it is the whole of what "one core" can be observed to mean here.

      Say plainly what this costs. It is weaker than the identity check it replaces, for the reason
      the old comment gave: two constructions in the same module evaluation usually land in the
      same millisecond, so a second core would often pass this too. A core that owns real mutable
      state should assert the stronger thing instead -- cause a change through one handle and
      observe it through the other, which no second instance can fake.
    */
    expect(nativeEywarianAPI.core.getWorkspaceSnapshot().bootedAt).toBe(
      nativeCoreAPI.getWorkspaceSnapshot().bootedAt,
    );
  });

  it('should carry every capability of the contract across the copy', () => {
    /*
      The failure `materializeAPI` can actually cause: a member that does not survive the walk is
      simply absent, and the first call to it fails on the server rather than here.

      Written out rather than derived from the object, because both ways of deriving it are
      vacuous. `Object.keys(nativeCoreAPI)` is empty -- the methods are on the prototype, which is
      the whole reason this api has to be materialised -- and reading the keys off the copy asks
      the copy to vouch for itself. The list is the contract; a member added to `NativeCoreAPI`
      without a line here is a member nothing checks.
    */
    const contract = [
      'ping',
      'getAppSummary',
      'listMetrics',
      'listWorkstreams',
      'listActivities',
      'listIntegrations',
      'listChecklist',
      'getWorkspaceSnapshot',
    ] as const satisfies readonly (keyof typeof nativeCoreAPI)[];

    expect(Object.keys(nativeEywarianAPI.core).sort()).toEqual([...contract].sort());
    for (const name of contract) {
      expect(typeof nativeEywarianAPI.core[name]).toBe('function');
    }
    expect(nativeEywarianAPI.core.listMetrics()).toEqual(nativeCoreAPI.listMetrics());
  });

  it('should report the boot time core owns, not a second one of its own', () => {
    expect(nativeEywarianDef.privateFields?.bootedAt).toBe(
      nativeCoreAPI.getWorkspaceSnapshot().bootedAt,
    );
  });

  it('should record which scaffold produced it, distinctly from its own id', () => {
    // The two are different facts: `templateId` traces a bug back to the
    // scaffold, while `id` is this project's identity in the server's global
    // eywarian namespace. Equal values mean the id was never made
    // project-specific, and every app from this template collides on connect.
    expect(nativeEywarianDef.privateFields?.templateId).toBe('mobile/capacitor-app/default');
    expect(nativeEywarianDef.id).not.toBe(nativeEywarianDef.privateFields?.templateId);
  });
});

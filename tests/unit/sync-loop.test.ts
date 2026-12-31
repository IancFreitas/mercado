/** Laço de sincronização: nenhuma alteração pode ficar esperando o intervalo de 20 s. */
import { afterEach, expect, it, vi } from 'vitest';
import { startSyncLoop, type Services } from '../../src/app/services';
import { PantryDB } from '../../src/db/db';
import { PantryRepo } from '../../src/db/repo';
import { SyncEngine } from '../../src/sync/engine';
import { MemorySyncServer } from '../../src/sync/memoryServer';

afterEach(() => vi.unstubAllGlobals());

it('alteração feita enquanto o ciclo recebe dados é enviada logo depois', async () => {
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('document', Object.assign(new EventTarget(), { visibilityState: 'visible' }));

  const server = new MemorySyncServer();
  const engine = await SyncEngine.create(new PantryDB('test-sync-loop'), 'devloop');
  const repo = new PantryRepo(engine, () => 'Ian');
  const { household, list } = await repo.createHousehold('Casa');
  server.createHousehold('user-ian', household.id);

  const transport = server.transportFor('user-ian');
  let pulls = 0;
  engine.setTransport({
    push: transport.push,
    pull: async (hid, since, limit) => {
      if (++pulls === 1) await repo.addItem(household.id, list.id, { name: 'Café' });
      return transport.pull(hid, since, limit);
    },
  });

  const session = { householdId: household.id, listId: list.id, displayName: 'Ian', householdConnected: true };
  const stop = startSyncLoop({ engine, repo, session, backend: null } as unknown as Services);
  try {
    await vi.waitFor(
      async () => {
        expect(pulls).toBeGreaterThan(1);
        expect(await engine.pendingCount(household.id)).toBe(0);
      },
      { timeout: 4000, interval: 50 },
    );
  } finally {
    stop();
  }
});

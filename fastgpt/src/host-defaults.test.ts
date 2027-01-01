import { afterEach, expect, test, vi } from 'vitest';
import plugin from '../index.ts';

afterEach(() => vi.unstubAllGlobals());

const context = { secrets: { apiKey: 'fixture-key' } } as never;

function mockAcceptedTask() {
  const fetch = vi.fn().mockResolvedValue(Response.json({ task_id: 'fixture-task', status: 'pending' }));
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

test.each([
  [{ prompt: '  A blue sphere  ' }, { prompt: 'A blue sphere', version: '8.2', mode: 'fast' }],
  [{ prompt: 'Relaxed', version: ' 8.1 ', mode: ' relax ' }, { prompt: 'Relaxed', version: '8.1', mode: 'relax' }],
  [{ prompt: 'Turbo', version: '8.2', mode: 'turbo' }, { prompt: 'Turbo', version: '8.2', mode: 'turbo' }],
  [{ prompt: 'Version only', version: '7' }, { prompt: 'Version only', version: '7', mode: 'fast' }],
  [{ prompt: 'Mode only', mode: 'relax' }, { prompt: 'Mode only', version: '8.2', mode: 'relax' }]
])('host generation applies defaults and preserves explicit inputs', async (input, fields) => {
  const fetch = mockAcceptedTask();
  const result = await plugin.getToolHandler('generate')!.handler(input as never, context);
  expect(result).toMatchObject({ taskId: 'fixture-task', status: 'pending' });
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch.mock.calls[0][0]).toBe('https://api.acedata.cloud/midjourney/imagine');
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ ...fields, action: 'generate', async: true });
});

test.each([
  ['generate', { prompt: '  ' }],
  ['generate', { prompt: 'Valid', version: '  ' }],
  ['generate', { prompt: 'Valid', mode: '' }],
  ['generate', { prompt: 'Valid', version: 8.2 }],
  ['generate', { prompt: 'Valid', mode: null }],
  ['retrieveTask', { taskId: '  ' }],
  ['retrieveTasks', { taskIds: [] }],
  ['retrieveTasks', { taskIds: ['task-1', '  '] }],
  ['retrieveTasks', { taskIds: Array.from({ length: 21 }, (_, i) => `task-${i}`) }]
])('host %s rejects invalid schema input before sending', async (tool, input) => {
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);
  await expect(plugin.getToolHandler(tool as string)!.handler(input as never, context)).rejects.toThrow();
  expect(fetch).not.toHaveBeenCalled();
});

test.each([
  ['retrieveTask', { taskId: ' task-1 ' }, { action: 'retrieve', id: 'task-1' }],
  ['retrieveTasks', { taskIds: [' task-1 ', 'task-2'] }, { action: 'retrieve_batch', ids: ['task-1', 'task-2'] }]
])('host %s trims and queries the existing task IDs', async (tool, input, payload) => {
  const body = (payload as { action: string }).action === 'retrieve'
    ? { id: 'task-1', status: 'pending' } : { items: [{ id: 'task-1', status: 'pending' }] };
  const fetch = vi.fn().mockResolvedValue(Response.json(body));
  vi.stubGlobal('fetch', fetch);
  await plugin.getToolHandler(tool as string)!.handler(input as never, context);
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch.mock.calls[0][0]).toBe('https://api.acedata.cloud/midjourney/tasks');
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual(payload);
});

test('Midjourney 8.1 rejects turbo before the request', async () => {
  const fetch=vi.fn();
  vi.stubGlobal('fetch',fetch);
  const handler=plugin.getToolHandler('generate')!.handler;
  await expect(handler({prompt:'Scene',version:'8.1',mode:'turbo'} as never,context)).rejects.toThrow('fast and relax');
  expect(fetch).not.toHaveBeenCalled();
});

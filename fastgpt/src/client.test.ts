import { afterEach, expect, test, vi } from 'vitest';
import { normalizeTask, retrieveTask, submitGeneration, retrieveTasks } from './client.js';

afterEach(() => vi.unstubAllGlobals());

test('submits one generation to the fixed service endpoint', async () => {
  const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ task_id: 'task-1', status: 'pending' }), { status: 200 }));
  vi.stubGlobal('fetch', fetch);
  const result = await submitGeneration({"prompt": "A teal ceramic cube on a cream background, studio product photograph --ar 1:1", "version": "8.2", "mode": "fast"}, 'test-key');
  expect(result).toMatchObject({ taskId: 'task-1', status: 'pending', success: false });
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch.mock.calls[0][0]).toBe('https://api.acedata.cloud/midjourney/imagine');
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({"prompt": "A teal ceramic cube on a cream background, studio product photograph --ar 1:1", "version": "8.2", "mode": "fast", "action": "generate"});
});

test('retrieves the same task and its terminal media URL without generating', async () => {
  const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({
    id: 'task-1', finished_at: 123,
    response: { success: true, data: [{ image_url: 'https://cdn.example/result.png' }], cost: { amount: 0.099 } }
  }), { status: 200 }));
  vi.stubGlobal('fetch', fetch);
  const result = await retrieveTask('task-1', 'test-key');
  expect(result).toMatchObject({ taskId: 'task-1', status: 'succeeded', success: true, costCredits: 0.099 });
  expect(result.mediaUrls).toEqual(['https://cdn.example/result.png']);
  expect(fetch.mock.calls[0][0]).toBe('https://api.acedata.cloud/midjourney/tasks');
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ action: 'retrieve', id: 'task-1' });
});

test('unfinished task is pending even when a partial response exists', () => {
  expect(normalizeTask({ id: 'task-1', finished_at: null, response: { success: true } }).status).toBe('pending');
});

test('HTTP errors and validation never expose secrets', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: { message: 'private upstream secret' } }), { status: 403 })));
  await expect(retrieveTask('task-1', 'private-key')).rejects.toThrow('HTTP 403');
  await expect(retrieveTask('task-1', 'Bearer private-key')).rejects.toThrow('without the Bearer prefix');
});

test('pending envelope remains pending even with nested success and media', () => {
  const task = normalizeTask({
    task_id: 'task-pending', status: 'processing',
    response: { success: true, data: [{ url: 'https://cdn.example/partial.png' }] }
  });
  expect(task.status).toBe('pending');
  expect(task.success).toBe(false);
  expect(task.mediaUrls).toEqual([]);
});

test('explicit nested failure takes precedence over an unfinished timestamp', () => {
  const task = normalizeTask({
    task_id: 'task-failed', finished_at: null,
    response: { status: 'failed', error: { message: 'private upstream' } }
  });
  expect(task.status).toBe('failed');
  expect(task.success).toBe(false);
  expect(task.mediaUrls).toEqual([]);
});

test('outer pending status wins over nested failure details', () => {
  const task = normalizeTask({
    task_id: 'task-pending-error', status: 'processing', finished_at: null,
    response: { success: false, error: { message: 'partial failure' } }
  });
  expect(task.status).toBe('pending');
  expect(task.success).toBe(false);
});

test('nested task state remains pending despite a partial media URL', () => {
  const task = normalizeTask({
    task: { id: 'task-nested', state: 'queued' },
    response: { data: [{ url: 'https://cdn.example/partial.png' }] }
  });
  expect(task.status).toBe('pending');
  expect(task.mediaUrls).toEqual([]);
});

test('completed task extracts media from a JSON-string response', () => {
  const task = normalizeTask({
    id: 'task-complete', finished_at: 123,
    response: JSON.stringify({ success: true, data: [{ url: 'https://cdn.example/final.png' }] })
  });
  expect(task.status).toBe('succeeded');
  expect(task.mediaUrls).toEqual(['https://cdn.example/final.png']);
});

test('batch retrieval sends one read-only query and keeps per-task status', async () => {
  const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ items: [
    { id: 'task-1', finished_at: 123, response: { success: true, data: [{ url: 'https://cdn.example/final.png' }] } },
    { id: 'task-2', status: 'processing', finished_at: null }
  ] }), { status: 200 }));
  vi.stubGlobal('fetch', fetch);
  const result = await retrieveTasks(['task-1', 'task-2'], 'test-key');
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch.mock.calls[0][0]).toBe('https://api.acedata.cloud/midjourney/tasks');
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ action: 'retrieve_batch', ids: ['task-1', 'task-2'] });
  expect(result).toMatchObject({ status: 'pending', success: false, taskIds: ['task-1', 'task-2'] });
  expect(result.items.map((item) => item.status)).toEqual(['succeeded', 'pending']);
  expect(result.mediaUrls).toEqual([]);
});

test('terminal image keeps the previous thumbnail and separately returns original image data', () => {
  const result=normalizeTask({
    id:'original',type:'imagine',finished_at:2,
    response:{task_id:'original',success:true,image_id:'123456789012345678',
      image_url:'https://example.com/thumb.png',raw_image_url:'https://example.com/full.png',
      raw_image_width:2048,raw_image_height:1536},
  },{lookup:true});
  expect(result).toMatchObject({
    status:'succeeded',mediaUrls:['https://example.com/thumb.png'],
    rawImageUrl:'https://example.com/full.png',rawImageWidth:2048,rawImageHeight:1536,imageId:'123456789012345678',
  });
});

test('valid original-only and Describe results remain usable', () => {
  const row={id:'original',finished_at:2};
  expect(normalizeTask({...row,type:'imagine',response:{task_id:'original',success:true,raw_image_url:'https://example.com/full.png'}},{lookup:true}))
    .toMatchObject({status:'succeeded',mediaUrls:['https://example.com/full.png']});
  expect(normalizeTask({...row,type:'describe',response:{task_id:'original',success:true,descriptions:['First', 'Second']}},{lookup:true}))
    .toMatchObject({status:'succeeded',mediaUrls:[],descriptions:['First','Second']});
  expect(normalizeTask({...row,type:'imagine',response:{task_id:'original',success:true,descriptions:['Not an image']}},{lookup:true}))
    .toMatchObject({status:'failed',errorCode:'missing_result',mediaUrls:[]});
});

test('missing completion hides both thumbnail and original media', () => {
  const result=normalizeTask({id:'original',created_at:1,response:{task_id:'original',success:true,
    image_url:'https://example.com/preview.png',raw_image_url:'https://example.com/preview-full.png'}},{lookup:true});
  expect(result).toMatchObject({status:'pending',mediaUrls:[]});
  expect(result.rawImageUrl).toBeUndefined();
});

test('lookup validates original task ID and trace', async () => {
  const fetch=vi.fn()
    .mockResolvedValueOnce(Response.json({}))
    .mockResolvedValueOnce(Response.json({id:'other',finished_at:2}))
    .mockResolvedValueOnce(Response.json({id:'original',trace_id:'a',response:{task_id:'original',trace_id:'b'}}));
  vi.stubGlobal('fetch',fetch);
  await expect(retrieveTask('original','fixture-key')).rejects.toThrow('not found');
  await expect(retrieveTask('original','fixture-key')).rejects.toThrow('original task');
  await expect(retrieveTask('original','fixture-key')).rejects.toThrow('original task trace');
});

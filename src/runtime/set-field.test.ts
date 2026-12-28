import { setField } from './set-field';

test('expands nested field names', () => {
  const data = {};
  setField(data, 'user[name]', 'liam');
  setField(data, 'user.tags[]', 'a');
  setField(data, 'user.tags[]', 'b');

  expect(data).toEqual({ user: { name: 'liam', tags: ['a', 'b'] } });
});

test.each([
  '__proto__[polluted]',
  '__proto__.polluted',
  'constructor[prototype][polluted]',
  'user[__proto__][polluted]',
])('ignores unsafe field name %s', (name) => {
  const data = {};
  setField(data, name, 'yes');

  expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  expect(data).toEqual({});
});

test('does not reuse inherited properties', () => {
  const data = {};
  setField(data, 'toString[polluted]', 'yes');
  setField(data, 'valueOf', 'text');

  expect(Object.prototype.toString).not.toHaveProperty('polluted');
  expect(data).toEqual({ toString: { polluted: 'yes' }, valueOf: 'text' });
});

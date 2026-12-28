// field names come from the request, these keys would reach Object.prototype
const UNSAFE_KEYS = ['__proto__', 'constructor', 'prototype'];

// inherited values, like toString, are shared by all objects and must not be used
function getOwn(target: any, key: string) {
  return Object.prototype.hasOwnProperty.call(target, key)
    ? target[key]
    : undefined;
}

export function setField<T extends Record<string, unknown>>(
  data: any,
  name: string,
  value: unknown,
): T {
  // a[b][c] becomes [ a, b, c ]
  const path = name.replace(/\[([^\]]+)?]/g, '.$1').split('.');

  if (path.some((key) => UNSAFE_KEYS.includes(key))) {
    return data as T;
  }

  let pointer = data;

  // walk the path, and create objects and arrays where required
  for (let i = 0; i < path.length - 1; i++) {
    // empty strings and numeric values, indicate arrays
    pointer[path[i]] =
      getOwn(pointer, path[i]) || (/^$|^[0-9]*$/.test(path[i + 1]) ? [] : {});

    pointer = pointer[path[i]];
  }

  const key = path[path.length - 1];
  const current = getOwn(pointer, key);

  if (Array.isArray(pointer)) {
    pointer.push(value);
  } else if (Array.isArray(current)) {
    current.push(value);
  } else if (typeof current !== 'undefined') {
    pointer[key] = [current, value];
  } else {
    pointer[key] = value;
  }

  return data as T;
}

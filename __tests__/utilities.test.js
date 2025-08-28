import { utilities as utils } from '../src/utilities.js';
describe('test arrayToAscii', () => {
  const digits = [48, 49, 50, 51, 52, 53, 54, 55, 56, 57]; // '0123456789'
  const uint8 = new Uint8Array(digits);
  const uint16 = new Uint16Array(digits);
  const uint32 = new Uint32Array(digits);
  test('string from array', () => {
    const str = utils.arrayToAscii(digits);
    expect(str).toBe('0123456789');
  });
  test('sub string from array', () => {
    const str = utils.arrayToAscii(digits, 1, 3);
    expect(str).toBe('123');
  });
  test('sub string from Uint8Array', () => {
    const str = utils.arrayToAscii(uint8, 1, 3);
    expect(str).toBe('123');
  });
  test('sub string from Uint16Array', () => {
    const str = utils.arrayToAscii(uint16, 1, 3);
    expect(str).toBe('123');
  });
  test('sub string from Uint32Array', () => {
    const str = utils.arrayToAscii(uint32, 1, 3);
    expect(str).toBe('123');
  });
});
describe('converting strings to and from various arrays', () => {
  let str;
  let a;
  const string = 'A\ud83d\ude0aB';
  const utf8 = new Uint8Array([65, 240, 159, 152, 138, 66]);
  const utf16 = new Uint16Array([65, 55357, 56842, 66]);
  const utf32 = new Uint32Array([65, 0x1f60a, 66]);
  const arr = [65, 0x1f60a, 66];
  // console.log(string);
  // console.log(arr);
  test('string to Array', () => {
    a = utils.stringToArray(string);
    expect(a).toEqual(arr);
  });
  test('string to utf-8', () => {
    a = utils.stringToUtf8(string);
    expect(a).toEqual(utf8);
  });
  test('string to utf-16', () => {
    a = utils.stringToUtf16(string);
    expect(a).toEqual(utf16);
  });
  test('string to utf-32', () => {
    a = utils.stringToUtf32(string);
    expect(a).toEqual(utf32);
  });
  test('Array to string', () => {
    let arr = [48, 49, 50, 51, 52, 53, 54, 55, 56, 57];
    str = utils.arrayToAscii(arr);
    expect(str).toBe('0123456789');
    str = utils.arrayToAscii(arr, 1);
    expect(str).toBe('123456789');
    str = utils.arrayToAscii(arr, 1, 1);
    expect(str).toBe('1');
    str = utils.arrayToAscii(arr, 1, 0);
    expect(str).toBe('');
    str = utils.arrayToAscii(arr, 1, -10);
    expect(str).toBe('');
    str = utils.arrayToAscii(arr, 1, 2);
    expect(str).toBe('12');
    str = utils.arrayToAscii(arr, 1, 20);
    expect(str).toBe('123456789');
  });
  test('UTF-32 to string', () => {
    str = utils.utf32ToString(utf32);
    expect(str).toBe(string);
    str = utils.utf32ToString(utf32, 1);
    expect(str).toBe('\ud83d\ude0aB');
    str = utils.utf32ToString(utf32, 1, 1);
    expect(str).toBe('\ud83d\ude0a');
    str = utils.utf32ToString(utf32, 1, 0);
    expect(str).toBe('');
    str = utils.utf32ToString(utf32, 1, -10);
    expect(str).toBe('');
    str = utils.utf32ToString(utf32, 1, 2);
    expect(str).toBe('\ud83d\ude0aB');
    str = utils.utf32ToString(utf32, 1, 20);
    expect(str).toBe('\ud83d\ude0aB');
  });
  test('UTF-8 to string', () => {
    str = utils.utf8ToString(utf8);
    expect(str).toBe(string);
    str = utils.utf8ToString(utf8, 1);
    expect(str).toBe('\ud83d\ude0aB');
    str = utils.utf8ToString(utf8, 1, 4);
    expect(str).toBe('\ud83d\ude0a');
    str = utils.utf8ToString(utf8, 1, 0);
    expect(str).toBe('');
    str = utils.utf8ToString(utf8, 1, -10);
    expect(str).toBe('');
    str = utils.utf8ToString(utf8, 1, 5);
    expect(str).toBe('\ud83d\ude0aB');
    str = utils.utf8ToString(utf8, 1, 50);
    expect(str).toBe('\ud83d\ude0aB');
    expect(() => utils.utf8ToString(utf8, 1, 3, true)).toThrow();
    expect(() => utils.utf8ToString(utf8, 1, 2, true)).toThrow();
    expect(() => utils.utf8ToString(utf8, 1, 1, true)).toThrow();
    expect(() => utils.utf8ToString(utf8, 1, 3)).not.toThrow();
    expect(() => utils.utf8ToString(utf8, 1, 2)).not.toThrow();
    expect(() => utils.utf8ToString(utf8, 1, 1)).not.toThrow();
  });
  test('UTF-16 to string', () => {
    str = utils.utf16ToString(utf16);
    expect(str).toBe(string);
    str = utils.utf16ToString(utf16, 1);
    expect(str).toBe('\ud83d\ude0aB');
    str = utils.utf16ToString(utf16, 1, 2);
    expect(str).toBe('\ud83d\ude0a');
    str = utils.utf16ToString(utf16, 1, 0);
    expect(str).toBe('');
    str = utils.utf16ToString(utf16, 1, -10);
    expect(str).toBe('');
    str = utils.utf16ToString(utf16, 1, 5);
    expect(str).toBe('\ud83d\ude0aB');
    str = utils.utf16ToString(utf16, 1, 50);
    expect(str).toBe('\ud83d\ude0aB');
    expect(() => utils.utf16ToString(utf16, 1, 1, true)).toThrow();
    expect(() => utils.utf16ToString(utf16, 1, 1)).not.toThrow();
  });
});
describe('test hexdump of lines', () => {
  const arr = [0x41, 0x42, 0x43, 0x1f600, 0x100000000, 0x45, 0x46, 0x47, 0x41, 0x42, 0x43];
  const uint8 = utils.stringToUtf8('Hello World!');
  const uint16 = utils.stringToUtf16('Hello Cherokee \u13c7\u13c8\u13c9\ud83d\ude00!');
  const uint32 = utils.stringToUtf32('Hello World\ud83d\ude00!');
  test('dump bytes from Uint8Array', () => {
    const str = utils.hexLineBytes(uint8);
    expect(/48 65/.test(str)).toBe(true);
    expect(/64 21/.test(str)).toBe(true);
    expect(/Hello World!/.test(str)).toBe(true);
  });
  test('dump words from Uint16Array', () => {
    const str = utils.hexLineWords(uint16);
    expect(/0048 0065/.test(str)).toBe(true);
    expect(/13C7 13C8 13C9/.test(str)).toBe(true);
    expect(/Hello Cherokee/.test(str)).toBe(true);
  });
  test('dump double words from Uint32Array', () => {
    const str = utils.hexLineDWords(uint32);
    expect(/00000064 0001F600 00000021/.test(str)).toBe(true);
    expect(/Hello World/.test(str)).toBe(true);
  });
  test('dump double words from Array', () => {
    const str = utils.hexLineArray(arr);
    expect(/0001F600 FFFFFFFF 00000045/.test(str)).toBe(true);
    expect(/ABC\ud83d\ude00\.EFG/.test(str)).toBe(true);
  });
});

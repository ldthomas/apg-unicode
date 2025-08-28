// Display the current working directory
// console.log('Current working directory:', process.cwd());
import { devNull } from 'os';
import { utilities as utils } from '../src/utilities.js';
import * as fs from 'fs';

const phraseIntervals = JSON.parse(fs.readFileSync('__tests__/phraseIntervals.json', 'utf-8'));
const sliceIntervals = JSON.parse(fs.readFileSync('__tests__/sliceIntervals.json', 'utf-8'));
let interval;
let start;
let length;
let end;

describe('Test the utility "phraseInterval"', () => {
  test.concurrent.each(Object.entries(phraseIntervals))('%s', (test_name, data) => {
    start = data.start === null ? undefined : data.start;
    length = data.length === null ? undefined : data.length;
    interval = utils.phraseInterval(data.string.length, start, length);
    expect(interval.charStart).toBe(data.charStart);
    expect(interval.charEnd).toBe(data.charEnd);
    expect(data.string.slice(data.charStart, data.charEnd)).toBe(data.substring);
  });
});
describe('Test the utility "sliceInterval"', () => {
  test.concurrent.each(Object.entries(sliceIntervals))('%s', (test_name, data) => {
    start = data.start === null ? undefined : data.start;
    end = data.end === null ? undefined : data.end;
    interval = utils.sliceInterval(data.string.length, start, end);
    expect(interval.indexStart).toBe(data.indexStart);
    expect(interval.indexEnd).toBe(data.indexEnd);
    expect(data.string.slice(data.indexStart, data.indexEnd)).toBe(data.substring);
  });
});

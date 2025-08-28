import { utilities as utils } from '../src/utilities.js';
import { identifiers as id } from '../src/identifiers.js';
import { Parser } from '../src/parser.js';
import { Ast } from '../src/ast.js';
import { default as Grammar } from '../__tests__/astGrammar.js';

const parser = new Parser(new Grammar());
const ast = new Ast();
parser.setAst(ast);
parser.setCallback('u_udt', (sys, chars, index, data) => {
  sys.state = id.NOMATCH;
  sys.phraseLength = 0;
  if (chars[index] >= 65 && chars[index] <= 90) {
    let i = index + 1;
    while (true) {
      let c = chars[i];
      if (c === undefined) {
        return; /* end of string with no match found */
      }
      if (c === 36) {
        sys.state = id.MATCH;
        sys.phraseLength = i - index + 1;
        data.udtName = utils.utf8ToString(chars, index, sys.phraseLength);
        return; /* found it */
      }
      if ((c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122)) {
        i++; /* keep looking */
      } else {
        return; /* character not part of string we are looking for */
      }
    }
  }
  return; /* first character not cap */
});
parser.setCallback('cat-name', (sys, chars, index, data) => {
  if (sys.state === id.MATCH) {
    data.catName = utils.utf8ToString(chars, index, sys.phraseLength);
  }
});
parser.setCallback('rep-name', (sys, chars, index, data) => {
  if (sys.state === id.MATCH) {
    if (data.repName) {
      data.repName.push(utils.utf8ToString(chars, index, sys.phraseLength));
    } else {
      data.repName = [];
      data.repName.push(utils.utf8ToString(chars, index, sys.phraseLength));
    }
  }
});
parser.setCallback('rnm-name', (sys, chars, index, data) => {
  if (sys.state === id.MATCH) {
    data.rnmName = utils.utf8ToString(chars, index, sys.phraseLength);
  }
});
ast.setCallback('cat-name', (state, chars, index, len, data) => {
  if (state === id.SEM_PRE) {
    data.catName = utils.utf8ToString(chars, index, len);
  }
});
// ast.setCallback('cat-test', (state, chars, index, len, data) => {
//   if (state === id.SEM_PRE) {
//     data.catTest = utils.utf8ToString(chars, index, len);
//   }
// });
ast.setCallback('rep-name', (state, chars, index, len, data) => {
  if (state === id.SEM_PRE) {
    if (data.repName) {
      data.repName.push(utils.utf8ToString(chars, index, len));
    } else {
      data.repName = [];
      data.repName.push(utils.utf8ToString(chars, index, len));
    }
  }
});
ast.setCallback('rnm-name', (state, chars, index, len, data) => {
  if (state === id.SEM_PRE) {
    data.rnmName = utils.utf8ToString(chars, index, len);
  }
});
ast.setCallback('u_udt', (state, chars, index, len, data) => {
  if (state === id.SEM_PRE) {
    data.udtName = utils.utf8ToString(chars, index, len);
  }
});

let str;
let parserData;
let astData;
let inputString;
let arr;
let result;
describe('AST callback functions vs Parser callback functions', () => {
  test('CAT', () => {
    inputString = 'Cat@';
    arr = utils.stringToUtf8(inputString);
    parserData = {};
    result = parser.parse('Start', arr, parserData);
    expect(result.success).toBe(true);
    str = JSON.stringify(parserData, null, 2);
    expect(/"catName": "Cat"/.test(str)).toBe(true);
  });
  test('REP - cat-name will appear on parse tree but not on AST', () => {
    inputString = 'Rep1#Rep2#Rep3#';
    arr = utils.stringToUtf8(inputString);
    parserData = {};
    astData = {};
    result = parser.parse('Start', arr, parserData);
    expect(result.success).toBe(true);
    str = JSON.stringify(parserData, null, 2);
    expect(/"catName": "Rep1"/.test(str)).toBe(true);
    ast.translate(astData);
    str = JSON.stringify(astData, null, 2);
    expect(/"catName": "Rep1"/.test(str)).toBe(false);
    expect(/"repName": \[.*"Rep1"/s.test(str)).toBe(true);
  });
  test('UDT - udt-name will appear on parse tree but not on AST', () => {
    inputString = 'UDTname$';
    arr = utils.stringToUtf8(inputString);
    parserData = {};
    astData = {};
    result = parser.parse('Start', arr, parserData);
    expect(result.success).toBe(true);
    str = JSON.stringify(parserData, null, 2);
    expect(/"catName": "UDTname"/.test(str)).toBe(true);
    expect(/"repName": \[.*"UDTname"/s.test(str)).toBe(true);
    ast.translate(astData);
    str = JSON.stringify(astData, null, 2);
    expect(/"catName": "UDTname"/.test(str)).toBe(false);
    expect(/"repName": \[.*"UDTname"/s.test(str)).toBe(false);
    expect(/"udtName": "UDTname\$"/.test(str)).toBe(true);
  });
  test('RNM - rnm-name will appear on parse tree but not on AST', () => {
    inputString = 'Rnm&';
    arr = utils.stringToUtf8(inputString);
    parserData = {};
    astData = {};
    result = parser.parse('Start', arr, parserData);
    expect(result.success).toBe(true);
    str = JSON.stringify(parserData, null, 2);
    expect(/"catName": "Rnm"/.test(str)).toBe(true);
    expect(/"repName": \[.*"Rnm"/s.test(str)).toBe(true);
    expect(/"rnmName": "Rnm"/.test(str)).toBe(true);
    ast.translate(astData);
    str = JSON.stringify(astData, null, 2);
    expect(/"catName": "Rnm"/.test(str)).toBe(false);
    expect(/"repName": \[.*"Rnm"/s.test(str)).toBe(false);
    expect(/"rnmName": "Rnm"/.test(str)).toBe(true);
  });
});

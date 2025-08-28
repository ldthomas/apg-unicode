import { utilities as utils } from '../../src/utilities.js';
import { identifiers as id } from '../../src/identifiers.js';
import { Parser } from '../../src/parser.js';
import { Ast } from '../../src/ast.js';
import { default as Utf8Grammar } from './utf8Grammar.js';
import { default as Utf16Grammar } from './utf16Grammar.js';
let parser;
let ast;
let data;
let result;
let arr;
const str = '{ simple { \u0394\u03a3\u03a6 { \ud83d\ude0e } \u03a0\u0392\u03a6 } text }';

function desc() {
  const str = `A demonstration of parsing Unicode input strings.
It is not uncommon for data to be represented in large, UTF-8, bytestream files.
An illustration of how to parse such a file directly in UTF-8 format without
the need of first transforming the data into an array of code points is presented.
Note that the same techniques used in this demonstration could be easily modified
to parse other Unicode bytestreams - UTF-16BE, UTF-16LE, UTF-32BE & UTF-32LE. 

Similarly, UTF-16 strings - 16-bit word arrays - can be parsed directly without
prior transformation to code points. An illlustration of this is also presented here.

Note that the example string for both examples contains Greek characters, 0x370-0x3ff,
which require 2-byte UTF-8 codes and emoticons, 0x1f600-0x1f64f,
which require 4-byte UTF-8 codes and UTF-16 surrogate pairs.
For the most satisfying experience these examples should be run in a terminal
capable of displaying these Unicode characters - such as Windows' PowerShell
or the Linux bash shell.
`;
  return str;
}
function help() {
  const str = `Usage: node examples/unicode/main.js [arg]
  arg:
<none>  Display a brief description and this help screen.
--help  Display this help screen.
--utf8  Demonstrate parsing a UTF-8 bytestream directly without prior transformation.
--utf16 Demonstrate parsing a UTF-16 word array directly without prior transformation.
`;
  return str;
}

const args = process.argv.slice(2);
if (!args[0]) {
  console.log(`\n${desc()}`);
  console.log(`\n${help()}`);
} else if (args[0] === '--help') {
  console.log(`\n${help()}`);
} else if (args[0] === '--utf8') {
  utf8Example();
} else if (args[0] === '--utf16') {
  utf16Example();
} else {
  console.log(`unrecognized argument: ${args[0]}`);
  console.log(help());
}

function utf16Example() {
  parser = new Parser(new Utf16Grammar());
  ast = new Ast();
  parser.setAst(ast);
  ast.setCallback('text', utf16Text);
  arr = utils.stringToUtf16(str);
  result = parser.parse('start', arr);
  if (result.success) {
    data = {};
    data.text = [];
    data.errors = [];
    ast.translate(data);
    if (data.errors.length > 0) {
      console.log('parsing errors');
      console.log(data.errors);
    } else {
      console.log('\nUTF-16 word array example');
      console.log('input string');
      console.log(str);
      console.log('\ntext phrases (quoted to show spaces)');
      for (let phrase of data.text) {
        console.log(`"${phrase}"`);
      }
    }
  } else {
    console.log('parse failed');
    console.log(JSON.stringify(result, null, 2));
  }
}
function utf16Text(state, chars, index, length, data) {
  if (state === id.SEM_PRE) {
    try {
      data.text.push(utils.utf16ToString(chars, index, length, true));
    } catch (e) {
      data.errors.push(`utf-8 transformation error: ${e.message}`);
    }
  }
}
function utf8Example() {
  parser = new Parser(new Utf8Grammar());
  ast = new Ast();
  parser.setAst(ast);
  ast.setCallback('text', utf8Text);
  arr = utils.stringToUtf8(str);
  result = parser.parse('start', arr);
  if (result.success) {
    data = {};
    data.text = [];
    data.errors = [];
    ast.translate(data);
    if (data.errors.length > 0) {
      console.log('parsing errors');
      console.log(data.errors);
    } else {
      console.log('\nUTF-8 byte stream example');
      console.log('input string');
      console.log(str);
      console.log('\ntext phrases (quoted to show spaces)');
      for (let phrase of data.text) {
        console.log(`"${phrase}"`);
      }
    }
  } else {
    console.log('parse failed');
    console.log(JSON.stringify(result, null, 2));
  }
}
function utf8Text(state, chars, index, length, data) {
  if (state === id.SEM_PRE) {
    try {
      data.text.push(utils.utf8ToString(chars, index, length, true));
    } catch (e) {
      data.errors.push(`utf-8 transformation error: ${e.message}`);
    }
  }
}

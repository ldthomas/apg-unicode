import { utilities as utils } from '../../src/utilities.js';
import { Parser } from '../../src/parser.js';
import { Trace } from '../../src/trace.js';
import { default as PhoneGrammar } from './phone-number.js';
import { default as NestedGrammar } from './nested.js';
let parser;
let trace;
let result;
let arr;

function desc() {
  const str = `A demonstration of the Trace facility.
When a parse fails the best way to find the problem is to examine a trace
of the parser's path through the parse tree. The Trace facility will display
a line of text for each passage of the parser through a parse tree node.
The display will indicate the direction of the flow through the node,
the tree depth at the node, whether the parse was successful at the node,
the identification of the node and the string that is being matched,
downward flow, or the phrase that was successfully matched, upward flow.

While the default configuration is often sufficient, there are several
parameters for customizing the display of the trace. For a complete discusion
of these parameters and their affect on the display, run 'npm run docco'
and see the documentation page at docs/src/trace.html.`;
  return str;
}
function help() {
  const str = `Usage: node examples/trace/main.js [arg]
  arg:
<none>        Display a brief description and this help screen.
--help        Display this help screen.
--displayType Demonstrate displaying characters as hexadecimal, ASCII or Unicode
              and how these display modes behave with the different possible input string array types.
--maxChars    Demonstrate restricting the number of characters displayed on a line.
--maxLines    Demonstrate restricting the number of lines displayed.
--lastLines   Demonstrate displaying only the first or last lines of the trace.`;
  return str;
}

const args = process.argv.slice(2);
if (!args[0]) {
  console.log(`\n${desc()}`);
  console.log(`\n${help()}`);
} else if (args[0] === '--help') {
  console.log(`\n${help()}`);
} else if (args[0] === '--displayType') {
  display('hex', 8);
  display('hex', 16);
  display('hex', 32);
  display('ascii');
  display('unicode');
} else if (args[0] === '--maxChars') {
  maxLines(true, 8);
} else if (args[0] === '--maxLines') {
  maxLines(false);
} else if (args[0] === '--lastLines') {
  maxLines(true);
} else {
  console.log(`unrecognized argument: ${args[0]}`);
  console.log(help());
}

function display(type, size) {
  const maxLines = 10;
  const maxChars = 40;
  const str32 = '{ simple { \u0394\u03a3\u03a6 { \ud83d\ude0e } \u03a0\u0392\u03a6 } text }';
  const str16 = '{ simple { \u0394\u03a3\u03a6 { :) } \u03a0\u0392\u03a6 } text }';
  const str8 = '{ simple { delta { :) } pi } text }';
  parser = new Parser(new NestedGrammar());
  if (type === 'hex' && size === 8) {
    trace = new Trace({ displayType: 'hex', maxChars: maxChars, maxLines: maxLines });
    parser.setTrace(trace);
    arr = utils.stringToUtf8(str8);
    result = parser.parse('start', arr, {});
    console.log('\ndisplayType = "hex", input = Uint8Array');
    console.log(trace.displayTrace());
  } else if (type === 'hex' && size === 16) {
    trace = new Trace({ displayType: 'hex', maxChars: maxChars, maxLines: maxLines });
    parser.setTrace(trace);
    arr = utils.stringToUtf16(str16);
    result = parser.parse('start', arr, {});
    console.log('\ndisplayType = "hex", input = Uint16Array');
    console.log(trace.displayTrace());
  } else if (type === 'hex' && size === 32) {
    trace = new Trace({ displayType: 'hex', maxChars: maxChars, maxLines: maxLines });
    parser.setTrace(trace);
    arr = utils.stringToUtf32(str32);
    result = parser.parse('start', arr, {});
    console.log('\ndisplayType = "hex", input = Uint32Array');
    console.log(trace.displayTrace());
  } else if (type === 'ascii') {
    trace = new Trace({ displayType: 'ascii', maxChars: maxChars, maxLines: maxLines });
    parser.setTrace(trace);
    arr = utils.stringToUtf8(str8);
    result = parser.parse('start', arr, {});
    console.log('\ndisplayType = "ascii"');
    console.log(trace.displayTrace());
  } else if (type === 'unicode') {
    trace = new Trace({ displayType: 'unicode', maxChars: maxChars, maxLines: maxLines });
    parser.setTrace(trace);
    arr = utils.stringToUtf32(str32);
    result = parser.parse('start', arr, {});
    console.log('\ndisplayType = "unicode"');
    console.log(trace.displayTrace());
  } else {
    throw new Error(`unrecognized type: ${type}`);
  }
}
function maxLines(last, chars) {
  const max = 10;
  parser = new Parser(new PhoneGrammar());
  trace = new Trace({ maxChars: chars, maxLines: max, lastLines: last });
  parser.setTrace(trace);
  arr = utils.stringToUtf8('(555)123-4567');
  result = parser.parse('phone-number', arr, {});
  console.log(trace.displayTrace());
  console.log(`lines displayed: ${max}`);
  console.log(`lines in trace : ${trace.lineCount()}`);
  let charsDisplayed = arr.length;
  if (chars) {
    charsDisplayed = chars;
  }
  console.log(`chars displayed: ${charsDisplayed}`);
  console.log(`chars in string: ${arr.length}`);
}

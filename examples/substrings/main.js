import { utilities as utils } from '../../src/utilities.js';
import { identifiers as id } from '../../src/identifiers.js';
import { Parser } from '../../src/parser.js';
import { default as PhoneGrammar } from './phone-number.js';
import { default as XmlGrammar } from './mock-xml.js';

function desc() {
  const str = `There are times when it is only neccessary to parse a part of a longer string.
Rather than incurring the overhead of slicing and reallocation of the substring
it is more efficient to simply parse the substring directly within the
full string. Two illustrations of doing this are given in this example.
`;
  return str;
}
function help() {
  const str = `Usage: node examples/substrings/main.js [arg]
  arg:
<none>    Display a brief description and this help screen.
--help    Display this help screen.
--simple  Demonstrate a simple case of parsing a substring located within a string.
          In this simple case a phone number is embedded within a longer string.
          Parsing just the phone number, ignoring the prefix and suffix,
          is illustrated
--complex Demonstrate parsing a complex grammar with separate parsers for different parts
          of the string. The example is a mock up of how one might proceed with XML
          where grammar components are sufficiently complex that it may be easier to
          design separate parsers for each of the components and then apply them consecutively.
`;
  return str;
}

const args = process.argv.slice(2);
if (!args[0]) {
  console.log(`\n${desc()}`);
  console.log(`\n${help()}`);
} else if (args[0] === '--help') {
  console.log(`\n${help()}`);
} else if (args[0] === '--simple') {
  simple();
} else if (args[0] === '--complex') {
  complex();
} else {
  console.log(`unrecognized argument: ${args[0]}`);
  console.log(help());
}

function simple() {
  const parser = new Parser(new PhoneGrammar());
  parser.setCallback('phone-number', (sys, chars, index, data) => {
    if (sys.state === id.MATCH) {
      data.phoneNumber = utils.utf32ToString(chars, index, sys.phraseLength);
    }
  });
  const str = '****(555)123-4567****';
  const data = {};
  /** the beginning and ending indexes of the substring follow the rule for String.slice(start, end) */
  const result = parser.parse('phone-number', str, data, 4, -4);
  if (result.success) {
    console.log('\nSUBSTRINGS: simple example');
    console.log('input string');
    console.log(str);
    console.log('\nparsed phone number');
    console.log(data.phoneNumber);
    console.log();
  } else {
    console.log('parse failed');
    console.log(JSON.stringify(result, null, 2));
  }
}
function complex() {
  let result;
  let index = 0;
  const str = `<?xml xml info?>
<!-- comment text -->
<!DOCTYPE root [ internal subset ]>
<?pi pi info ?>
<root>root text</root>
<!-- comment text -->
`;
  console.log('\nSUBSTRINGS: complex example');
  console.log('input string');
  console.log(str);
  console.log();
  /** parse the string sequentially by significant XML components */
  result = parseXmldecl(str, index);
  index += result.matched;
  result = parseMisc(str, index);
  index += result.matched;
  result = parseDoctype(str, index);
  if (result.matched > 0) {
    index += result.matched;
    result = parseMisc(str, index);
  }
  index += result.matched;
  result = parseElement(str, index);
  index += result.matched;
  result = parseMisc(str, index);
}
function parseXmldecl(str, index) {
  const parser = new Parser(new XmlGrammar());
  parser.setCallback('xml-decl', (sys, chars, index, data) => {
    if (sys.state === id.MATCH) {
      data.phrase = utils.utf32ToString(chars, index, sys.phraseLength);
    }
  });
  const data = {};
  const result = parser.parse('xml-decl', str, data, index);
  if (result.state === id.NOMATCH) {
    throw new Error(`XML declaration parser error: result: ${JSON.stringify(result)}`);
  }
  if (result.matched > 0) {
    console.log(`XML declaration:`);
    console.log(`"${data.phrase}"\n`);
  }
  return result;
}
function parseMisc(str, index) {
  const parser = new Parser(new XmlGrammar());
  parser.setCallback('misc', (sys, chars, index, data) => {
    if (sys.state === id.MATCH) {
      data.phrase.push(utils.utf32ToString(chars, index, sys.phraseLength));
    }
  });
  const data = { phrase: [] };
  const result = parser.parse('misc', str, data, index);
  if (result.state === id.NOMATCH) {
    throw new Error(`Misc parser error: result: ${JSON.stringify(result)}`);
  }
  if (result.matched > 0) {
    console.log(`Misc:`);
    console.log(`"${data.phrase}"\n`);
  }
  return result;
}
function parseDoctype(str, index) {
  const parser = new Parser(new XmlGrammar());
  parser.setCallback('doctype', (sys, chars, index, data) => {
    if (sys.state === id.MATCH) {
      data.phrase = utils.utf32ToString(chars, index, sys.phraseLength);
    }
  });
  const data = {};
  const result = parser.parse('doctype', str, data, index);
  if (result.state === id.NOMATCH) {
    throw new Error(`doctype parser error: result: ${JSON.stringify(result)}`);
  }
  if (result.matched > 0) {
    console.log(`doctype:`);
    console.log(`"${data.phrase}"\n`);
  }
  return result;
}
function parseElement(str, index) {
  const parser = new Parser(new XmlGrammar());
  parser.setCallback('element', (sys, chars, index, data) => {
    if (sys.state === id.MATCH) {
      data.phrase = utils.utf32ToString(chars, index, sys.phraseLength);
    }
  });
  const data = {};
  const result = parser.parse('element', str, data, index);
  if (result.state === id.NOMATCH) {
    throw new Error(`element parser error: result: ${JSON.stringify(result)}`);
  }
  console.log(`element:`);
  console.log(`"${data.phrase}"\n`);
  return result;
}

import { utilities as utils } from '../../src/utilities.js';
import { Parser } from '../../src/parser.js';
import { Stats } from '../../src/stats.js';
import { default as SipGrammar } from './sip.js';
let parser;
let stats;
let result;
let arr;

function desc() {
  const str = `A demonstration of the Stats facility.
Just as the Trace facility is the primary debugging tool for the parser
Stats is a 'code coverage tool'. It will tell you which nodes are
getting hit the most often. And especially which rule names are getting
hit most often. This can, in some cases, allow for rewriting the grammar
or the callback functions for more optimal performance.`;
  return str;
}
function help() {
  const str = `Usage: node examples/stats/main.js [arg]
  arg:
<none>  Display a brief description and this help screen.
--help  Display this help screen.
--hits  Demonstrate displaying rule/UDT hit counts ordered by number of hits descending.
--alpha Demonstrate displaying rule/UDT hit counts ordered alphabetically by name.
--index Demonstrate displaying rule/UDT hit counts ordered by index descending.
        Index order is the order the names appear in the SABNF grammar.
`;
  return str;
}

const args = process.argv.slice(2);
if (!args[0]) {
  console.log(`\n${desc()}`);
  console.log(`\n${help()}`);
} else if (args[0] === '--help') {
  console.log(`\n${help()}`);
} else if (args[0] === '--hits') {
  display('hits');
} else if (args[0] === '--alpha') {
  display('alpha');
} else if (args[0] === '--index') {
  display('index');
} else {
  console.log(`unrecognized argument: ${args[0]}`);
  console.log(help());
}

function display(type) {
  const invite = `INVITE sip:sips%3Auser%40example.com@example.net SIP/2.0
To: sip:%75se%72@example.com
From: <sip:I%20have%20spaces@example.net>;tag=938
Max-Forwards: 87
i: esc01.239409asdfakjkn23onasd0-3234
CSeq: 234234 INVITE
Via: SIP/2.0/UDP host5.example.net;branch=z9hG4bKkdjuw
C: application/sdp
Contact:
  <sip:cal%6Cer@host5.example.net;%6C%72;n%61me=v%61lue%25%34%31>
Content-Length: 150

v=0
o=mhandley 29739 7272939 IN IP4 192.0.2.1
s=-
c=IN IP4 192.0.2.1
t=0 0
m=audio 49217 RTP/AVP 0 12
m=video 3227 RTP/AVP 31
a=rtpmap:31 LPC
`;
  parser = new Parser(new SipGrammar());
  stats = new Stats();
  parser.setStats(stats);
  arr = utils.stringToUtf8(invite);
  result = parser.parse('SIP-message', arr, {});
  if (type === 'hits') {
    console.log('\ndisplay: total hit counts per node type');
    console.log(stats.displayStats());
    console.log('\ndisplay: ordered by hit counts, descending');
    console.log('         (Note: rule names not hit are omitted)');
    console.log(stats.displayHits('hits'));
  } else if (type === 'alpha') {
    console.log('\ndisplay: total hit counts per node type');
    console.log(stats.displayStats());
    console.log('\ndisplay: ordered by alphabetically by rule name');
    console.log('         (Note: rule names not hit are omitted)');
    console.log(stats.displayHits('alpha'));
  } else if (type === 'index') {
    console.log('\ndisplay: total hit counts per node type');
    console.log(stats.displayStats());
    console.log('\ndisplay: ordered by rule name index (in order of occurance in ABNF grammar)');
    console.log('         (Note: rule names not hit are omitted)');
    console.log(stats.displayHits('index'));
  } else {
    throw new Error(`unrecognized type: ${type}`);
  }
}

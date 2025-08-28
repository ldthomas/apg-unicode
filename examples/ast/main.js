import { utilities as utils } from '../../src/utilities.js';
import { identifiers as id } from '../../src/identifiers.js';
import { Parser } from '../../src/parser.js';
import { Ast } from '../../src/ast.js';
import { default as Grammar } from './astGrammar.js';
const grammar = new Grammar();
let parser;
let ast;
let result;
let str;
let parserData;
let astData;

function desc() {
  const str = `A demonstration of the use of the AST.
Demonstrate the problem of interpeting rule phrases directly
from the parser's rule callback functions. It is possible,
and for large grammars probable, that successfully matched rule phrases
may ultimately be cancelled when the alternative branch they exist on
fails. On the other hand, AST node phrases will only be retained if
a) the node phrase is requested and 2) the entire branch that it is on succeeds.
  
This example will translate phrases from both the parse tree (parser callback functions)
and from traversing the AST (AST callback functions) demonstrating the parse tree
problem and the AST solution.

This example also illustrates the use of UDTs with the AST.
That is, user-defined terminals, or handwritten phrase recognition code snippets.

The grammar for this demonstration has several alternatives which can be partially
successful even when the alternative ultimately fails:

`;
  return str + grammar.toString();
}
function help() {
  const str = `Usage: node examples/ast/main.js [args]
 args:
<none>  Display a brief description and this help screen.
--help  Display this help screen.
--cat   Run a successful 'cat-test' alternative.
        The cat-name phrase will be successful on both
        the parse tree and the AST
--rep   Run a successful 'rep-test' alternative.
        The rep-name phrases will be successful on both the parse tree and the AST.
        However, the cat-name phrase will incorrectly remain on the parse tree
        after the cat-test alternative branch fails. 
--rnm   Run a successful 'rnm-test' alternative.
        The rnm-name phrase will be successful on both the parse tree and the AST.
        However, the phrase will incorrectly remain on the first two parse tree branches
        after the cat-test & rep-test alternative branches fail. 
--udt   Run a successful 'udt-test' alternative.
        The udt-name phrase will be successful on all branches of the parse tree.
        However, the phrase will incorrectly remain on the first three parse tree branches
        after the cat-test & rep-test & rnm-test alternative branches fail. 
        Note that this also demonstrates capturing a UDT phrase on the AST.
  `;
  return str;
}

const args = process.argv.slice(2);
if (!args[0]) {
  console.log(desc());
  console.log(help());
} else if (args[0] === '--help') {
  console.log(help());
} else if (args[0] === '--cat') {
  demo('Cat@');
} else if (args[0] === '--rep') {
  demo('Rep1#Rep2#Rep3#');
} else if (args[0] === '--rnm') {
  demo('Rnm&');
} else if (args[0] === '--udt') {
  demo('UDT$');
} else {
  console.log(`unrecognized argument: ${args[0]}`);
  console.log(help());
}

function demo(string) {
  parser = new Parser(grammar);
  ast = new Ast();
  parser.setAst(ast);
  setCallbacks(parser, ast);
  parserData = {};
  astData = {};
  result = parser.parse('Start', string, parserData);
  str = JSON.stringify(parserData, null, 2);
  console.log('\nParser data');
  console.log(str);
  if (result.success) {
    ast.translate(astData);
    str = JSON.stringify(astData, null, 2);
    console.log('\nAST data');
    console.log(str);
  } else {
    str = JSON.stringify(result, null, 2);
    console.log('parse failed');
    console.log(str);
  }
}
function setCallbacks(parser, ast) {
  parser.setCallback('u_udt', udtName);
  parser.setCallback('cat-name', catName);
  parser.setCallback('rep-name', repName);
  parser.setCallback('rnm-name', rnmName);
  ast.setCallback('u_udt', astUdt);
  ast.setCallback('cat-name', astCat);
  ast.setCallback('rep-name', astRep);
  ast.setCallback('rnm-name', astRnm);
}
/* Parser callback function */
function udtName(sys, chars, index, data) {
  sys.state = id.NOMATCH;
  sys.phraseLength = 0;
  if (chars[index] >= 65 && chars[index] <= 90) {
    let i = index + 1;
    while (true) {
      let c = chars[i];
      if (c === undefined) {
        sys.state = id.MATCH;
        sys.phraseLength = i - index;
        data.udtName = utils.utf32ToString(chars, index, sys.phraseLength);
        return; /* end of string is a match */
      }
      if ((c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122)) {
        i++; /* keep looking */
      } else {
        sys.state = id.MATCH;
        sys.phraseLength = i - index;
        data.udtName = utils.utf32ToString(chars, index, sys.phraseLength);
        return; /* found a match */
      }
    }
  }
  return; /* first character not cap */
}
function catName(sys, chars, index, data) {
  if (sys.state === id.MATCH) {
    data.catName = utils.utf32ToString(chars, index, sys.phraseLength);
  }
}
function repName(sys, chars, index, data) {
  if (sys.state === id.MATCH) {
    if (data.repName) {
      data.repName.push(utils.utf32ToString(chars, index, sys.phraseLength));
    } else {
      data.repName = [];
      data.repName.push(utils.utf32ToString(chars, index, sys.phraseLength));
    }
  }
}
function rnmName(sys, chars, index, data) {
  if (sys.state === id.MATCH) {
    data.rnmName = utils.utf32ToString(chars, index, sys.phraseLength);
  }
}

/* AST callback function */
function astCat(state, chars, index, length, data) {
  if (state === id.SEM_PRE) {
    data.catName = utils.utf32ToString(chars, index, length);
  }
}
function astRep(state, chars, index, length, data) {
  if (state === id.SEM_PRE) {
    if (data.repName) {
      data.repName.push(utils.utf32ToString(chars, index, length));
    } else {
      data.repName = [];
      data.repName.push(utils.utf32ToString(chars, index, length));
    }
  }
}
function astRnm(state, chars, index, length, data) {
  if (state === id.SEM_PRE) {
    data.rnmName = utils.utf32ToString(chars, index, length);
  }
}
function astUdt(state, chars, index, length, data) {
  if (state === id.SEM_PRE) {
    data.udtName = utils.utf32ToString(chars, index, length);
  }
}

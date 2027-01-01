/*Copyright (C) 2019-2026 Crawford Currie http://c-dot.co.uk*/
/* eslint-env node, mocha */
/* global describe, it */
import path from "path";
import { fileURLToPath } from 'url';
import { Dictionary } from "../src/Dictionary.js";
import fs from "fs";
import { assert } from "chai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const Fs = fs.promises;

/**
 * Unit tests for Dictionary (and inherently, for LetterNode)
 */
describe("Dictionary", () => {

  function UNit() {}

  it("loads words", () => {
    let dic = new Dictionary("test");
    assert(dic.addWord('A'));
    assert(dic.addWord('ANT'));
    assert(dic.addWord('TAN'));
    assert(!dic.addWord('ANT'));
    let s = [];
    dic.eachWord(w => s.push(w));
    assert.deepEqual(s, [ 'A', 'ANT', 'TAN' ]);
    dic.addWord('ANT');
    s = [];
    dic.eachWord(w => s.push(w));
    assert.deepEqual(s, [ 'A', 'ANT', 'TAN' ]);
    assert(dic.hasWord('ANT'));
    assert(!dic.hasWord('TNA'));
    dic.addWord('TA');
    dic.addWord('RANT');
    const anags = dic.findAnagrams("nat ");
    assert.deepEqual(anags, {
      A: 'A',
      ANT: 'ANT',
      TA: 'TA',
      TAN: 'TAN',
      RANT: " ANT"
    });
  });

  it("loads a dictionary", () => {
    return Fs.readFile(`${__dirname}/data/dictionary.dict`)
    .then(data => new Dictionary("test").loadDAWG(data.buffer))
    .then(dic => {
      assert(dic.hasWord('LAZY'));
      assert(!dic.match("AXE"));
      assert.equal(dic.match("LAZY").letter, 'Y');
    });
  });

  // Load and extend a dictionary with new words
  it("extends a dictionary", () => {
    return Fs.readFile(`${__dirname}/data/dictionary.dict`)
    .then(data => new Dictionary("test").loadDAWG(data.buffer))
    .then(dic => {
      assert(dic.hasWord("QUICK"));
      assert(!dic.hasWord("AARDVAARK"));
      assert(!dic.hasSequence("VAAR"));

      dic.addWord("AARDVAARK");
      assert(dic.hasSequence("VAAR"));

      dic.addWord("BISON");
      dic.addWord("BISONIC");

      assert(dic.hasWord("BISON"));
      assert(dic.hasWord("BISONIC"));

      assert(dic.hasSequence("VAAR"));
    });
  });

  it("removes words", () => {
    return Fs.readFile(`${__dirname}/data/dictionary.dict`)
    .then(data => new Dictionary("test").loadDAWG(data.buffer))
    .then(dic => {
      // Word not in the dictionary whould return false
      assert(!dic.hideWord("NOTAWORDHONEST"));
      // Word that is also a root shouldn't damage the root
      assert(dic.hideWord("WEE"));
      assert(!dic.hasWord("WEE"));
      assert(dic.hasWord("WEENSY"));
      // Word that is in the middle and end of other words
      assert(dic.hasWord("FINITE"));
      assert(dic.hideWord("FINITE"));
      assert(!dic.hasWord("FINITE"));
      assert(dic.hasWord("INFINITE"));
      assert(dic.hasWord("FINITELY"));
      dic.hideWord("FINITELY");
      assert(!dic.hasWord("FINITELY"));
      // Word that has been removed can be re-added painlessly
      dic.addWord("FINITELY");
      assert(dic.hasWord("FINITELY"));
      dic.addWord("WEE");
      assert(dic.hasWord("WEE"));
      assert(dic.hasWord("WEENSY"));
    });
  });

  it("builds links", () => {
    let dic = new Dictionary("test");
    dic.addWord('A');
    dic.addWord('ANT');
    dic.addWord('TAN');

    dic.addLinks();

    const s = dic.getSequenceRoots('N');
    assert(s.length === 2);
    assert.equal(s[0].preNodes[0].letter, 'A');
    assert.deepEqual(s[0].preLetters, ['A']);
    assert.equal(s[0].postNodes[0].letter, 'T');
    assert.deepEqual(s[0].postLetters, ['T']);

    assert.equal(s[1].preNodes[0].letter, 'A');
    assert.deepEqual(s[1].preLetters, ['A']);
    assert.equal(s[1].postNodes.length, 0);
    assert.deepEqual(s[1].postLetters.length, 0);
  });

  it("hangmen", () => {
    return Fs.readFile(`${__dirname}/data/dictionary.dict`)
    .then(data => new Dictionary("test").loadDAWG(data.buffer))
    .then(dic => {
      assert.deepEqual(
        dic.findHangmen("H NGM N"),
        [ 'HANGMAN', 'HANGMEN', 'HUNGMAN', 'HUNGMEN' ] );
      assert.deepEqual(
        dic.findHangmen("H NGMEN"),
        [ 'HANGMEN', 'HUNGMEN' ]
      );
      assert.deepEqual(
        dic.findHangmen("H NGMENS"),
        []);
    });
  });

  it("excludes hidden words from hangman matches", () => {
    return Fs.readFile(`${__dirname}/data/dictionary.dict`)
    .then(data => new Dictionary("test").loadDAWG(data.buffer))
    .then(dic => {
      assert(dic.hideWord("HANGMAN"));
      assert.deepEqual(dic.findHangmen("HANGMAN"), []);
      assert.deepEqual(
        dic.findHangmen("H NGM N"),
        [ 'HANGMEN', 'HUNGMAN', 'HUNGMEN' ]);
      dic.addWord("HANGMAN");
      assert.deepEqual(dic.findHangmen("HANGMAN"), [ 'HANGMAN' ]);
    });
  });

  it("add..hide", () => {
    return Fs.readFile(`${__dirname}/data/dictionary.dict`)
    .then(data => new Dictionary("test").loadDAWG(data.buffer))
    .then(dict => {
      dict.addLinks();
      return Promise.all([
        Fs.readFile(`${__dirname}/data/dictionary.txt`),
        Fs.readFile(`${__dirname}/data/dictionary.white`),
        Fs.readFile(`${__dirname}/data/dictionary.black`)
      ])
      .then(b => {
        const white = b[1].toString().split("\n");
        const black = b[2].toString().split("\n");
        const words = b[0].toString().split("\n")
              .filter(w => w.length > 0);

        for (const w of white)
          dict.addWord(w);
        for (const w of white)
          assert(dict.hasWord(w));

        for (const w of black)
          dict.hideWord(w);
        for (const w of black)
          assert(!dict.hasWord(w));

        words.forEach(w => {
          if (!black.includes(w))
            assert(dict.hasWord(w));
        });
      });
    });
  });
});

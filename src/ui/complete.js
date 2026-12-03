// Autocomplete that teaches (the code editor, ui/Editor.jsx). It suggests Python's words and the methods you can call,
// each with what it does in plain words ("popleft(): take from the front, the oldest"), and the names in your own code
// (`self.waiting`, your methods). It only ever finishes a word you started; it never writes code for you. Settings can
// turn it off. Other languages use their editor's own suggestions.
import { autocompletion, completionKeymap } from '@codemirror/autocomplete';
import { localCompletionSource } from '@codemirror/lang-python';

// [name, what it does, takes something between the brackets?]
const METHODS = [
  ['append', 'add to the end', 1],
  ['appendleft', 'add to the front (a deque)', 1],
  ['pop', 'take one off the end and give it back (a dict: take a key out)', 0],
  ['popleft', 'take from the front: the oldest (a deque)', 0],
  ['insert', 'put an item at a position', 1],
  ['remove', 'take out the first one that matches', 1],
  ['extend', 'add every item from another list to the end', 1],
  ['index', 'where it first appears', 1],
  ['count', 'how many times it appears', 1],
  ['sort', 'put the list in order, in place', 0],
  ['reverse', 'flip the order, in place', 0],
  ['copy', 'a separate copy', 0],
  ['clear', 'empty it', 0],
  ['get', 'look up a key: None (or what you give) if it’s missing', 1],
  ['items', 'each key together with its value', 0],
  ['keys', 'every key', 0],
  ['values', 'every value', 0],
  ['setdefault', 'look up a key, adding it first if it’s missing', 1],
  ['update', 'add everything from another dict', 1],
  ['add', 'put an item in a set', 1],
  ['discard', 'take an item out of a set, if it’s there', 1],
  ['union', 'everything in either set', 1],
  ['intersection', 'only what’s in both sets', 1],
  ['join', 'glue a list of text together, with this text between', 1],
  ['split', 'cut text into a list', 0],
  ['strip', 'trim spaces off both ends', 0],
  ['startswith', 'does the text begin with this?', 1],
  ['endswith', 'does the text end with this?', 1],
  ['replace', 'swap one piece of text for another', 1],
  ['lower', 'the text in small letters', 0],
  ['upper', 'the text in capital letters', 0],
];
const BUILTINS = [
  ['len', 'how many items', 1],
  ['range', 'the numbers from 0 up to (not including) n', 1],
  ['enumerate', 'each item together with its position', 1],
  ['sorted', 'a sorted copy', 1],
  ['sum', 'add them all up', 1],
  ['min', 'the smallest', 1],
  ['max', 'the biggest', 1],
  ['any', 'True if at least one is true', 1],
  ['all', 'True if every one is true', 1],
  ['print', 'show it in Output', 1],
  ['isinstance', 'is it this kind of thing?', 1],
  ['abs', 'the number without its minus sign', 1],
  ['zip', 'pair up two lists, side by side', 1],
  ['reversed', 'the items, last first', 1],
  ['list', 'a list (or turn something into one)', 0],
  ['dict', 'a dict: keys that point to values', 0],
  ['set', 'a set: no repeats, fast “is it in there?”', 0],
  ['str', 'turn it into text', 1],
  ['int', 'turn it into a whole number', 1],
  ['tuple', 'a list that can’t change', 0],
  ['deque', 'a line you can add to and take from at both ends, fast', 0],
];
const KEYWORDS = [
  ['def', 'start a function'],
  ['class', 'start a class: a kind of object, with its own methods'],
  ['return', 'hand back an answer and stop'],
  ['for', 'do this for each item'],
  ['while', 'keep doing this while it’s true'],
  ['if', 'only do this when it’s true'],
  ['elif', 'otherwise, if this is true'],
  ['else', 'otherwise'],
  ['in', 'is it inside? / for each item in'],
  ['not', 'the opposite'],
  ['and', 'both have to be true'],
  ['or', 'at least one has to be true'],
  ['None', 'nothing: no value'],
  ['True', 'yes'],
  ['False', 'no'],
  ['import', 'bring in a module'],
  ['from', 'bring in one thing from a module'],
  ['break', 'leave the loop now'],
  ['continue', 'skip to the next round of the loop'],
  ['pass', 'do nothing (a placeholder)'],
  ['lambda', 'a tiny function in one line'],
  ['self', 'this object: its own data and methods'],
  ['try', 'try this, and catch what goes wrong'],
  ['except', 'what to do when it goes wrong'],
  ['raise', 'stop with an error'],
  ['assert', 'stop if this isn’t true (what tests use)'],
  ['with', 'use something, then tidy it up'],
  ['yield', 'hand back one answer at a time'],
];

// a call: put the brackets in, with the cursor inside when something goes there
const call = (name, args) => (view, completion, from, to) => {
  const text = `${name}()`;
  view.dispatch({
    changes: { from, to, insert: text },
    selection: { anchor: from + text.length - (args ? 1 : 0) },
    userEvent: 'input.complete',
  });
};
/** @param {any[]} entry [name, what it does, takes something?] @param {string} type */
const asOption = ([name, what, args], type) => ({
  label: name,
  displayLabel: type === 'keyword' ? name : `${name}()`,
  detail: what,
  type,
  apply: type === 'keyword' ? name : call(name, args),
});

// the names in your own code that can follow "self.": what you store on it, and its methods
function ownNames(doc) {
  const seen = new Map();
  for (const m of doc.matchAll(/\bself\.(\w+)\s*=(?!=)/g))
    if (!seen.has(m[1]))
      seen.set(m[1], { label: m[1], detail: 'yours: kept on this object', type: 'property' });
  for (const m of doc.matchAll(/^\s+def (\w+)\s*\(\s*self\s*(,?)/gm))
    if (!seen.has(m[1]) && !m[1].startsWith('__'))
      seen.set(m[1], {
        label: m[1],
        displayLabel: `${m[1]}()`,
        detail: 'yours: a method you wrote',
        type: 'method',
        apply: call(m[1], !!m[2]),
      });
  return [...seen.values()];
}

/** @param {import('@codemirror/autocomplete').CompletionContext} context */
function teachPython(context) {
  const dot = context.matchBefore(/[\w)\]]\.\w*$/);
  if (dot) {
    const from = context.state.doc.sliceString(dot.from, dot.to).indexOf('.') + dot.from + 1;
    const before = context.state.doc.sliceString(Math.max(0, from - 6), from - 1);
    const options = /\bself$/.test(before)
      ? ownNames(context.state.doc.toString())
      : METHODS.map((m) => asOption(m, 'method'));
    return { from, options, validFor: /^\w*$/ };
  }
  const word = context.matchBefore(/\w+$/);
  if (!word || (word.to - word.from < 2 && !context.explicit)) return null;
  return {
    from: word.from,
    options: [
      ...BUILTINS.map((b) => asOption(b, 'function')),
      ...KEYWORDS.map((k) => asOption(k, 'keyword')),
    ],
    validFor: /^\w*$/,
  };
}

/** what the editor adds for autocomplete in this language, or nothing when it's switched off */
export const completeExt = (lang, on) =>
  !on
    ? []
    : lang === 'python'
      ? autocompletion({
          override: [teachPython, localCompletionSource],
          icons: false,
          maxRenderedOptions: 8,
        })
      : autocompletion({ icons: false, maxRenderedOptions: 8 });

export { completionKeymap };

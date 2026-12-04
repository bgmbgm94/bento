// Puzzles: LeetCode from the top down. The page is a metro line of patterns (easy at the top),
// each puzzle opens as a lesson with a mission card (three stars) and a "scale it up" ladder
// that races your code from 10 items to a billion.
import { useEffect, useMemo, useState } from 'react';
import { t, tx } from '../i18n.js';
import {
  PUZZLES as BUILTIN,
  STATIONS as BUILTIN_STATIONS,
  allPuzzles,
  allStations,
  TIERS,
  stationOf,
  puzzleById,
  humanTime,
  fmtN,
} from '../puzzles.js';
import { ideaById } from '../ideas.js';
import { RoundsShelf } from './Rounds.jsx';
import { DesignShelf, DesignStudio } from './Designs.jsx';
import { DailyCard } from './Daily.jsx';
import { LoopShelf } from './Loop.jsx';
import { DESIGNS } from '../designs.js';
import { PatternArt } from './PatternArt.jsx';

const starsOf = (rec) => (rec?.s || []).filter(Boolean).length;

// ─────────────────────────────────────────────── the page
/**
 * @param {{ progress?: Record<string, any>, onOpen: (puzzle: any) => void, onRound?: (round: any) => void, onRoundAt?: (round: any, k: number) => void, onIdeas?: () => void,
 *   onIdea?: (idea: any) => void, races?: any[], onRace?: (race: any) => void, onDesignDone?: (id: string) => void,
 *   onLearn?: (skill: string, kind: 'shaky' | 'solid', what?: string) => void, lessons?: any[], openDesign?: string, onDesignOpened?: () => void,
 *   setProgress?: (fn: (p: any) => any) => void, projects?: any[], atlases?: Record<string, any>, onMockRound?: (round: any) => void }} props
 */
export default function Puzzles({
  progress = {},
  lessons = [],
  openDesign,
  onDesignOpened,
  onOpen,
  onRound,
  onRoundAt,
  onIdeas,
  onIdea,
  races = [],
  onRace,
  onDesignDone,
  onLearn,
  setProgress,
  projects,
  atlases,
  onMockRound,
}) {
  const PUZZLES = allPuzzles();
  const STATIONS = allStations();
  const done = progress.puzzles || {};
  const total = PUZZLES.length * 3;
  const got = PUZZLES.reduce((s, p) => s + starsOf(done[p.id]), 0);
  const [compass, setCompass] = useState(false);
  const [design, setDesign] = useState(null);
  // a link someone sent (?design=payments) opens that design, once
  useEffect(() => {
    const sent = DESIGNS.find((d) => d.id === openDesign);
    if (!sent) return;
    setDesign(sent);
    onDesignOpened?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when Practice opens
  }, []);
  const next = PUZZLES.find((p) => starsOf(done[p.id]) < 3) || PUZZLES[0];
  return (
    <div className="ideas puzzles">
      <div className="ideas-inner pz-inner">
        <DailyCard progress={progress} lessons={lessons} onOpen={onOpen} />
        <div className="hello">{t('LeetCode, from the top down')}</div>
        <h1 className="home-h">{tx('Puzzles that *scale*.')}</h1>
        <div className="pz-hero">
          <div className="pz-hero-art">
            <PatternArt kind="shape" big />
          </div>
          <div className="pz-hero-t">
            <p className="ex-sub long">
              {PUZZLES.length} interview puzzles in the order that makes them easy. Each one starts
              with code that already works, then asks: <b>what if there were a billion?</b>
            </p>
            <p className="ex-sub short">
              {PUZZLES.length} interview puzzles. Make it work, then ask:{' '}
              <b>what if there were a billion?</b>
            </p>
            <div className="pz-3">
              <span>
                <i>✓</i>make it work
              </span>
              <span>
                <i>👾</i>survive the gremlins
              </span>
              <span>
                <i>🚀</i>make it scale
              </span>
            </div>
            <div className="pz-hero-acts">
              <button className="btn" onClick={() => onOpen(next)}>
                {got ? 'Continue' : 'Start at the top'}: {next.title} →
              </button>
              <button className="btn ghost" onClick={() => setCompass(true)}>
                🧭 Which pattern? (a game)
              </button>
              <span className="pz-total" title="stars earned">
                <b>{got}</b> / {total} ★
              </span>
            </div>
          </div>
        </div>
        {compass && <Compass onClose={() => setCompass(false)} onOpen={onOpen} />}
        {onRound && <RoundsShelf progress={progress} onOpen={onRound} onReview={onRoundAt} />}
        <DesignShelf progress={progress} onOpen={setDesign} onIdea={onIdea} />
        {design && (
          <DesignStudio
            design={design}
            onClose={() => setDesign(null)}
            onDone={onDesignDone}
            onIdea={(idea) => {
              setDesign(null);
              onIdea?.(idea);
            }}
            onLearn={onLearn}
          />
        )}
        {setProgress && onRound && (
          <LoopShelf
            progress={progress}
            setProgress={setProgress}
            onDesignDone={onDesignDone}
            projects={projects}
            atlases={atlases}
            onRound={onRound}
            onMockRound={onMockRound}
            onPuzzle={onOpen}
            onIdea={onIdea}
            onLearn={onLearn}
          />
        )}
        <ScaleChart onOpen={onOpen} />
        {races.length > 0 && (
          <div className="races">
            <div className="races-h">
              <span className="mini-h">{t('algorithm races')}</span>
              <span className="muted small">
                {t('Same problem, different algorithms, raced live on bigger and bigger inputs.')}
              </span>
            </div>
            <div className="race-row">
              {races.map((race, i) => (
                <button key={race.id} className="race-card" onClick={() => onRace(race)}>
                  <svg viewBox="0 0 120 54" className="race-art" aria-hidden="true">
                    {(race.growth.calls || []).map((call, k) => {
                      const curve = [
                        (x) => x * x * 0.9,
                        (x) => x * 1.6 + 2,
                        (x) => Math.log2(x + 1) * 6,
                      ][k % 3];
                      const pts = Array.from(
                        { length: 12 },
                        (_, j) =>
                          `${8 + j * 9.5},${50 - Math.min(44, curve(j * 0.6 + (i % 2)) * (k === 0 ? 1.2 : 1))}`,
                      ).join(' ');
                      return (
                        <polyline
                          key={k}
                          points={pts}
                          fill="none"
                          stroke={['#ff8a5b', '#4cc9a0', '#a78bfa'][k]}
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      );
                    })}
                  </svg>
                  <b>{race.title.split(':')[0]}</b>
                  <span>{race.title.split(':')[1]?.trim()}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="metro">
          {STATIONS.map((station, i) => {
            const ps = PUZZLES.filter((p) => p.st === station.id);
            const sg = ps.reduce((a, p) => a + starsOf(done[p.id]), 0);
            return (
              <div
                key={station.id}
                className={`station ${sg === ps.length * 3 ? 'full' : sg ? 'some' : ''}`}
                style={{ animationDelay: `${i * 35}ms` }}
              >
                <div className="st-rail">
                  <span className="st-dot">{sg === ps.length * 3 ? '★' : i + 1}</span>
                </div>
                <div className="st-art">
                  <PatternArt kind={station.art} />
                </div>
                <div className="st-body">
                  <div className="st-h">
                    <b>{station.name}</b>
                    <span>{station.motto}</span>
                  </div>
                  <div className="st-like">{station.like}</div>
                  <div className="st-pz">
                    {ps.map((puzzle) => (
                      <button
                        key={puzzle.id}
                        className={`pz-chip t-${puzzle.tier}`}
                        onClick={() => onOpen(puzzle)}
                        title={puzzle.hook}
                      >
                        <span className="pz-tier">{TIERS[puzzle.tier][0]}</span>
                        <span className="pz-name">{puzzle.title}</span>
                        <span className="pz-stars">
                          {[0, 1, 2].map((k) => (
                            <i key={k} className={done[puzzle.id]?.s?.[k] ? 'on' : ''}>
                              ★
                            </i>
                          ))}
                        </span>
                        {puzzle.lc && <span className="pz-lc">#{puzzle.lc[0]}</span>}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
          <div className="station beyond">
            <div className="st-rail">
              <span className="st-dot">🌍</span>
            </div>
            <div className="st-art">
              <PatternArt kind="beyond" />
            </div>
            <div className="st-body">
              <div className="st-h">
                <b>Beyond one computer</b>
                <span>When even the clever way isn’t enough</span>
              </div>
              <div className="st-like">
                At a billion users, one machine runs out of memory or time. That’s where real
                companies’ tricks begin.
              </div>
              <div className="st-pz">
                {['ring', 'bloom', 'mapreduce', 'lsm', 'lru', 'hll']
                  .map((id) => ideaById[id])
                  .filter(Boolean)
                  .map((idea) => (
                    <button key={idea.id} className="pz-chip idea" onClick={() => onIdea(idea)}>
                      <span className="pz-tier">⬡</span>
                      <span className="pz-name">{idea.title}</span>
                      <span className="pz-lc">{idea.company}</span>
                    </button>
                  ))}
                <button className="pz-chip idea more" onClick={onIdeas}>
                  <span className="pz-name">All clever ideas →</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// The one chart behind every puzzle: how long each kind of algorithm takes as n grows.
// Assumes Python doing about 10 million simple steps a second.
/** @type {Array<[growth: string, say: string, steps: (n: number) => number, puzzle: string, example: string]>} */
const CLASSES = [
  ['O(1)', 'look it up', () => 1, 'dupes', 'a dictionary lookup'],
  ['O(log n)', 'halve it', (n) => Math.log2(n), 'search', 'binary search'],
  ['O(n)', 'look at each once', (n) => n, 'twosum', 'Two Sum, the clever way'],
  ['O(n log n)', 'sort first', (n) => n * Math.log2(n), 'merge', 'merging intervals'],
  ['O(n²)', 'compare every pair', (n) => n * n, 'twosum', 'Two Sum, the obvious way'],
  [
    'O(2ⁿ)',
    'try every combination',
    (n) => Math.pow(2, Math.min(n, 1100)),
    'subsets',
    'every subset',
  ],
];
const NS = [10, 100, 1000, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9];
function ScaleChart({ onOpen }) {
  const [k, setK] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto) return;
    if (k >= NS.length - 1) {
      setAuto(false);
      return;
    }
    const timer = setTimeout(() => setK((x) => x + 1), k === 0 ? 900 : 520);
    return () => clearTimeout(timer);
  }, [k, auto]);
  const size = NS[k];
  const secs = CLASSES.map(([, , f]) => f(size) / 1e7);
  const logScale = (s) => Math.max(0, Math.log10(s * 1e7));
  const max = Math.log10(13.8e9 * 365.25 * 86400 * 1e7);
  return (
    <div className="scalechart">
      <div className="sc-h">
        <div>
          <div className="mini-h">the one chart behind every puzzle</div>
          <b>How long would it take at</b> <span className="sc-n">n = {fmtN(size)}</span>
          <b>?</b>
        </div>
        <input
          type="range"
          min="0"
          max={NS.length - 1}
          step="1"
          value={k}
          onChange={(e) => {
            setAuto(false);
            setK(+e.target.value);
          }}
          aria-label="how many items"
        />
      </div>
      <div className="sc-rows">
        {CLASSES.map(([cls, say, , pid, ex], i) => {
          const human = humanTime(secs[i]);
          return (
            <button
              key={cls}
              className="sc-row"
              onClick={() => onOpen(puzzleById(pid))}
              title={`Example: ${ex}`}
            >
              <span className="sc-o">{cls}</span>
              <span className="sc-say">{say}</span>
              <span className="sc-bar">
                <i
                  className={`c${human.c}`}
                  style={{
                    width: `${Math.max(2, Math.min(100, (logScale(secs[i]) / max) * 100))}%`,
                  }}
                />
              </span>
              <span className={`sc-t c${human.c}`}>
                {human.e} {human.t}
              </span>
            </button>
          );
        })}
      </div>
      <div className="muted small">
        Python does roughly 10 million simple steps a second. Click a row to open a puzzle that runs
        at that speed.
      </div>
    </div>
  );
}

// "Which pattern?" — read a puzzle, guess the way of thinking. Pattern spotting is the real interview skill.
function Compass({ onClose, onOpen }) {
  const deck = useMemo(
    () =>
      BUILTIN.filter((x) => x.st !== 'start')
        .sort(() => Math.random() - 0.5)
        .slice(0, 6),
    [],
  );
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState(0);
  const puzzle = deck[i];
  const opts = useMemo(() => {
    if (!puzzle) return [];
    const others = BUILTIN_STATIONS.filter((s) => s.id !== puzzle.st && s.id !== 'start')
      .sort(() => Math.random() - 0.5)
      .slice(0, 2);
    return [stationOf(puzzle), ...others].sort(() => Math.random() - 0.5);
  }, [puzzle]);
  if (!puzzle)
    return (
      <div className="compass done fade-in">
        <div className="cp-h">
          🧭 {score} of {deck.length}
        </div>
        <p>
          {score === deck.length
            ? 'A perfect read. Interviewers love people who name the pattern first.'
            : score >= deck.length / 2
              ? 'Good instincts. Pattern spotting gets faster with every puzzle you solve.'
              : 'Spotting the pattern is the hard part, and it comes with practice. Each station on the line teaches one.'}
        </p>
        <div className="cp-acts">
          <button
            className="btn ghost"
            onClick={() => {
              setI(0);
              setScore(0);
              setPick(null);
            }}
          >
            Play again
          </button>
          <button className="link" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    );
  const right = pick && pick === puzzle.st;
  return (
    <div className="compass fade-in">
      <div className="cp-top">
        <span className="mini-h">
          which pattern? · {i + 1} of {deck.length}
        </span>
        <button className="link" onClick={onClose}>
          ✕
        </button>
      </div>
      <div className="cp-q">“{puzzle.hook}”</div>
      <div className="cp-opts">
        {opts.map((opt) => (
          <button
            key={opt.id}
            disabled={!!pick}
            className={`cp-opt ${pick ? (opt.id === puzzle.st ? 'ok' : opt.id === pick ? 'no' : '') : ''}`}
            onClick={() => {
              setPick(opt.id);
              if (opt.id === puzzle.st) setScore((x) => x + 1);
            }}
          >
            <PatternArt kind={opt.art} />
            <b>{opt.name}</b>
            <span>{opt.motto}</span>
          </button>
        ))}
      </div>
      {pick && (
        <div className={`cp-why ${right ? 'ok' : ''}`}>
          <b>{right ? 'Yes!' : `It’s ${stationOf(puzzle).name}.`}</b> {stationOf(puzzle).like}
          <div className="cp-acts">
            <button className="link" onClick={() => onOpen(puzzle)}>
              Open “{puzzle.title}”
            </button>
            <button
              className="btn"
              onClick={() => {
                setPick(null);
                setI(i + 1);
              }}
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

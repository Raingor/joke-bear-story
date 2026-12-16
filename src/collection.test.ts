import { describe, expect, it } from 'vitest';
import { choose, newGame } from './engine';
import { collect, parseCollection } from './collection';

describe('persistent story collection', () => {
  it('unions memories across restarts without changing the active story', () => {
    const state = newGame();
    state.memories = ['tea', 'bread'];
    let collection = collect(parseCollection(null), state);
    collection = collect(collection, newGame());
    expect(collection.memories).toEqual(['tea', 'bread']);
    expect(newGame().memories).toEqual([]);
    expect(state.memories).toEqual(['tea', 'bread']);
  });
  it('saves an independent final choice checkpoint before endings', () => {
    const state = newGame();
    state.node = 'last-choice';
    state.visited.push('last-choice');
    state.courage = 1;
    const saved = collect(parseCollection(null), state);
    const first = choose(saved.checkpoint!, 1);
    const second = choose(saved.checkpoint!, 1);
    expect(first).toEqual(second);
    expect(first.courage).toBe(2);
    expect(saved.checkpoint!.courage).toBe(1);
    expect(collect(saved, first).checkpoint).toEqual(saved.checkpoint);
    expect(parseCollection(JSON.stringify(saved))).toEqual(saved);
  });
  it('rejects corrupt checkpoints and unknown memories', () => {
    expect(parseCollection('{')).toEqual({ memories: [], checkpoint: null });
    expect(parseCollection('null')).toEqual({ memories: [], checkpoint: null });
    expect(parseCollection(JSON.stringify({ memories: ['tea', 'tea', 'unknown', '__proto__'], checkpoint: newGame() }))).toEqual({ memories: ['tea'], checkpoint: null });
  });
});

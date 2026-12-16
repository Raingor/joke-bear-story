import { parseSave, type GameState } from './engine';
import { memories, type MemoryId } from './story';

export interface Collection { memories: MemoryId[]; checkpoint: GameState | null }

export function parseCollection(raw: string | null): Collection {
  try {
    const saved = JSON.parse(raw || '{}');
    const checkpoint = parseSave(JSON.stringify(saved.checkpoint));
    return {
      memories: Array.isArray(saved.memories) ? [...new Set(saved.memories.filter((id: unknown): id is MemoryId => typeof id === 'string' && Object.hasOwn(memories, id)))] as MemoryId[] : [],
      checkpoint: checkpoint?.node === 'last-choice' && checkpoint.ending === null ? checkpoint : null,
    };
  } catch { return { memories: [], checkpoint: null }; }
}

export function collect(collection: Collection, state: GameState): Collection {
  return {
    memories: [...new Set([...collection.memories, ...state.memories])],
    checkpoint: state.node === 'last-choice' && state.ending === null ? structuredClone(state) : collection.checkpoint,
  };
}

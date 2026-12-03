import { D1OperationalStore, D2PersonalStore, D3MasterStore } from '../types';
import { createD1Seed } from './d1Seed';
import { createD2Seed } from './d2Seed';
import { createD3Seed } from './d3Seed';

export function createInitialSeedData(): {
  d1: D1OperationalStore;
  d2: D2PersonalStore;
  d3: D3MasterStore;
} {
  return {
    d1: createD1Seed(),
    d2: createD2Seed(),
    d3: createD3Seed(),
  };
}

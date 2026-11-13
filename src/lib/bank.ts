import bankJson from '../data/polity.json';
import mapJson from '../data/polityMap.json';
import type { Bank, SyllabusMap } from './types';

export const bank = bankJson as Bank;
export const syllabusMap = mapJson as unknown as SyllabusMap;

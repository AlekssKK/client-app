import { request } from './client';
import type { Street } from '../types/models';

export function getStreets(): Promise<Street[]> {
  return request<Street[]>('/api/streets', { method: 'GET' });
}

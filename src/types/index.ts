// src/types/index.ts
export interface Todo {
  id: number;
  task: string;
  is_completed: boolean;
  created_at: string; // ISO 8601 형식의 문자열로 저장됨
}
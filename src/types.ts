export type Priority = 'high' | 'medium' | 'low'
export type Filter = 'all' | 'active' | 'completed'
export type Theme = 'light' | 'dark'
export interface Task { id: string; title: string; completed: boolean; priority: Priority; createdAt: number }

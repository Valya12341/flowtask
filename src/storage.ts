import type { Task, Theme } from './types'

const TASKS_KEY = 'flowtask.tasks.v1'
const THEME_KEY = 'flowtask.theme'

export function loadTasks(): Task[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(TASKS_KEY) ?? '[]')
    if (!Array.isArray(value)) return []
    return value.filter((item): item is Task => Boolean(item) && typeof item === 'object' && typeof (item as Task).id === 'string' && typeof (item as Task).title === 'string' && typeof (item as Task).completed === 'boolean' && ['high', 'medium', 'low'].includes((item as Task).priority) && typeof (item as Task).createdAt === 'number')
  } catch { return [] }
}
export const saveTasks = (tasks: Task[]) => localStorage.setItem(TASKS_KEY, JSON.stringify(tasks))
export function loadTheme(): Theme {
  const saved = localStorage.getItem(THEME_KEY)
  return saved === 'dark' || saved === 'light' ? saved : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}
export const saveTheme = (theme: Theme) => localStorage.setItem(THEME_KEY, theme)

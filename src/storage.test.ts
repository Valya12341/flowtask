import { beforeEach, describe, expect, it, vi } from 'vitest'
import { loadTasks, loadTheme, saveTasks } from './storage'
import type { Task } from './types'

beforeEach(() => { localStorage.clear(); vi.stubGlobal('matchMedia', () => ({ matches: false })) })
describe('storage', () => {
  it('restores valid tasks', () => { const tasks: Task[] = [{ id:'1', title:'Тест', completed:false, priority:'high', createdAt:1 }]; saveTasks(tasks); expect(loadTasks()).toEqual(tasks) })
  it('survives corrupted data', () => { localStorage.setItem('flowtask.tasks.v1', '{bad'); expect(loadTasks()).toEqual([]) })
  it('uses system theme by default', () => { expect(loadTheme()).toBe('light') })
})

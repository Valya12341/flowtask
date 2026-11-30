import { AnimatePresence, motion } from 'framer-motion'
import { Check, CheckCircle2, Circle, Command, ListTodo, Menu, Moon, Pencil, Plus, Search, Sun, Trash2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { loadTasks, loadTheme, saveTasks, saveTheme } from './storage'
import type { Filter, Priority, Task, Theme } from './types'

const filters: { id: Filter; label: string }[] = [{ id: 'all', label: 'Все задачи' }, { id: 'active', label: 'Активные' }, { id: 'completed', label: 'Выполненные' }]
const priorityLabel: Record<Priority, string> = { high: 'Высокий', medium: 'Средний', low: 'Низкий' }

function Logo() { return <div className="brand"><span className="logo"><Check size={18} strokeWidth={3} /></span><span>FlowTask</span></div> }

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks)
  const [theme, setTheme] = useState<Theme>(loadTheme)
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [editing, setEditing] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')
  const [deleted, setDeleted] = useState<Task | null>(null)
  const [toast, setToast] = useState('')
  const [mobileNav, setMobileNav] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { saveTasks(tasks) }, [tasks])
  useEffect(() => { document.documentElement.dataset.theme = theme; saveTheme(theme); document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#171719' : '#f5f5f3') }, [theme])
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') { event.preventDefault(); inputRef.current?.focus() }
      if ((event.metaKey || event.ctrlKey) && event.key === '/') { event.preventDefault(); (document.querySelector('.search input') as HTMLInputElement)?.focus() }
      if (event.key === 'Escape') { setEditing(null); setMobileNav(false) }
    }
    addEventListener('keydown', handler); return () => removeEventListener('keydown', handler)
  }, [])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2200); return () => clearTimeout(t) }, [toast])
  useEffect(() => { if (!deleted) return; const t = setTimeout(() => setDeleted(null), 5000); return () => clearTimeout(t) }, [deleted])

  const stats = useMemo(() => ({ total: tasks.length, done: tasks.filter(t => t.completed).length, active: tasks.filter(t => !t.completed).length }), [tasks])
  const progress = stats.total ? Math.round(stats.done / stats.total * 100) : 0
  const visible = useMemo(() => tasks.filter(t => (filter === 'all' || (filter === 'completed' ? t.completed : !t.completed)) && t.title.toLowerCase().includes(query.trim().toLowerCase())).sort((a,b) => Number(a.completed) - Number(b.completed) || b.createdAt - a.createdAt), [tasks, filter, query])

  function addTask(e: React.FormEvent) {
    e.preventDefault(); const title = newTitle.trim(); if (!title) { setToast('Введите название задачи'); inputRef.current?.focus(); return }
    setTasks(v => [{ id: crypto.randomUUID(), title: title.slice(0, 160), completed: false, priority, createdAt: Date.now() }, ...v]); setNewTitle(''); setToast('Задача добавлена')
  }
  function toggle(id: string) { setTasks(v => v.map(t => t.id === id ? { ...t, completed: !t.completed } : t)); setToast('Статус обновлён') }
  function remove(task: Task) { setTasks(v => v.filter(t => t.id !== task.id)); setDeleted(task); setToast('') }
  function undo() { if (!deleted) return; setTasks(v => [...v, deleted]); setDeleted(null); setToast('Задача восстановлена') }
  function startEdit(task: Task) { setEditing(task.id); setEditValue(task.title) }
  function commitEdit(id: string) { const title = editValue.trim(); if (title) { setTasks(v => v.map(t => t.id === id ? { ...t, title: title.slice(0, 160) } : t)); setToast('Изменения сохранены') } setEditing(null) }

  return <div className="app-shell">
    <header className="mobile-header"><Logo/><button className="icon-btn" aria-label="Открыть меню" onClick={() => setMobileNav(true)}><Menu/></button></header>
    <AnimatePresence>{mobileNav && <motion.div className="scrim" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={() => setMobileNav(false)} />}</AnimatePresence>
    <aside className={mobileNav ? 'sidebar open' : 'sidebar'}>
      <div className="sidebar-top"><Logo/><button className="icon-btn mobile-close" aria-label="Закрыть меню" onClick={() => setMobileNav(false)}><X/></button></div>
      <nav aria-label="Фильтры задач">{filters.map(item => <button key={item.id} className={filter === item.id ? 'nav-item active' : 'nav-item'} onClick={() => { setFilter(item.id); setMobileNav(false) }}><span className="nav-icon">{item.id === 'all' ? <ListTodo/> : item.id === 'active' ? <Circle/> : <CheckCircle2/>}</span>{item.label}<span className="badge">{item.id === 'all' ? stats.total : item.id === 'active' ? stats.active : stats.done}</span></button>)}</nav>
      <div className="sidebar-footer"><button className="theme-button" onClick={() => setTheme(v => v === 'light' ? 'dark' : 'light')}>{theme === 'light' ? <Moon/> : <Sun/>}<span>{theme === 'light' ? 'Тёмная тема' : 'Светлая тема'}</span></button><div className="shortcut"><Command size={13}/> K <span>Новая задача</span></div></div>
    </aside>

    <main className="main">
      <div className="content">
        <section className="page-head"><div><p className="eyebrow">МОЁ ПРОСТРАНСТВО</p><h1>{filter === 'all' ? 'Все задачи' : filter === 'active' ? 'Активные' : 'Выполненные'}</h1><p className="subtitle">Сосредоточьтесь на важном — остальное сохранит FlowTask.</p></div><div className="date-chip">{new Intl.DateTimeFormat('ru-RU', { weekday:'short', day:'numeric', month:'short' }).format(new Date())}</div></section>
        <section className="progress-card" aria-label={`Прогресс ${progress}%`}><div className="progress-copy"><span>Сегодняшний прогресс</span><strong>{stats.done} из {stats.total}</strong></div><div className="progress-track"><motion.div animate={{width:`${progress}%`}} transition={{type:'spring', stiffness:80}} /></div><span className="progress-percent">{progress}%</span></section>
        <form className="composer" onSubmit={addTask}><button type="submit" className="add-symbol" aria-label="Добавить задачу"><Plus/></button><input ref={inputRef} value={newTitle} onChange={e => setNewTitle(e.target.value)} maxLength={160} placeholder="Что нужно сделать?" aria-label="Новая задача"/><select value={priority} onChange={e => setPriority(e.target.value as Priority)} aria-label="Приоритет"><option value="high">Высокий</option><option value="medium">Средний</option><option value="low">Низкий</option></select><button type="submit" className="primary">Добавить <span>↵</span></button></form>
        <div className="toolbar"><label className="search"><Search/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Поиск задач…" aria-label="Поиск задач"/><kbd>⌘ /</kbd></label><span>{visible.length} {visible.length === 1 ? 'задача' : 'задач'}</span></div>
        <section className="task-list" aria-live="polite"><AnimatePresence mode="popLayout">
          {visible.map(task => <motion.article layout initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} exit={{opacity:0,x:30,height:0,marginBottom:0}} className={task.completed ? 'task completed' : 'task'} key={task.id}>
            <button className="check" onClick={() => toggle(task.id)} aria-label={task.completed ? `Вернуть задачу ${task.title}` : `Выполнить задачу ${task.title}`}>{task.completed && <Check/>}</button>
            <div className="task-body">{editing === task.id ? <input className="edit-input" autoFocus value={editValue} maxLength={160} onChange={e => setEditValue(e.target.value)} onBlur={() => commitEdit(task.id)} onKeyDown={e => { if(e.key === 'Enter') commitEdit(task.id); if(e.key === 'Escape') setEditing(null) }} aria-label="Изменить задачу"/> : <><span className="task-title">{task.title}</span><span className={`priority ${task.priority}`}><i/>{priorityLabel[task.priority]}</span></>}</div>
            <div className="task-actions"><button onClick={() => startEdit(task)} aria-label={`Редактировать ${task.title}`}><Pencil/></button><button onClick={() => remove(task)} aria-label={`Удалить ${task.title}`}><Trash2/></button></div>
          </motion.article>)}
        </AnimatePresence>{visible.length === 0 && <motion.div className="empty" initial={{opacity:0}} animate={{opacity:1}}><span><CheckCircle2/></span><h2>{query ? 'Ничего не найдено' : filter === 'completed' ? 'Здесь появятся победы' : 'Пространство свободно'}</h2><p>{query ? 'Попробуйте изменить запрос.' : 'Добавьте первую задачу и начните двигаться вперёд.'}</p></motion.div>}</section>
      </div>
      <footer>FlowTask · Данные хранятся только на вашем устройстве</footer>
    </main>
    <AnimatePresence>{(toast || deleted) && <motion.div className="toast" role="status" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:10}}>{deleted ? <><span>Задача удалена</span><button onClick={undo}>Отменить</button></> : <><CheckCircle2/>{toast}</>}</motion.div>}</AnimatePresence>
  </div>
}

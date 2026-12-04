import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CalendarDays,
  Check,
  CheckCircle2,
  CheckSquare,
  Circle,
  ListTodo,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';

type Priority = 'low' | 'medium' | 'high';
type Filter = 'all' | 'active' | 'completed';

interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: Priority;
  dueDate: string;
  createdAt: number;
}

const STORAGE_KEY = 'nexora.todos.v1';
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All tasks' },
  { id: 'active', label: 'In progress' },
  { id: 'completed', label: 'Completed' },
];

function readTasks(): Task[] {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is Task =>
      item !== null &&
      typeof item === 'object' &&
      typeof item.id === 'string' &&
      typeof item.title === 'string' &&
      typeof item.completed === 'boolean' &&
      (item.priority === 'low' || item.priority === 'medium' || item.priority === 'high') &&
      typeof item.dueDate === 'string' &&
      typeof item.createdAt === 'number'
    );
  } catch {
    return [];
  }
}

function makeId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function formatDueDate(value: string) {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00`);
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(date);
}

export function TodoList() {
  const [tasks, setTasks] = useState<Task[]>(readTasks);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [tasks]);

  const completedCount = tasks.filter((task) => task.completed).length;
  const activeCount = tasks.length - completedCount;
  const progress = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  const visibleTasks = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return tasks
      .filter((task) => {
        if (filter === 'active' && task.completed) return false;
        if (filter === 'completed' && !task.completed) return false;
        return !normalizedQuery || task.title.toLocaleLowerCase().includes(normalizedQuery);
      })
      .sort((a, b) => Number(a.completed) - Number(b.completed) || b.createdAt - a.createdAt);
  }, [filter, query, tasks]);

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    setTasks((current) => [{
      id: makeId(),
      title: cleanTitle,
      completed: false,
      priority,
      dueDate,
      createdAt: Date.now(),
    }, ...current]);
    setTitle('');
    setPriority('medium');
    setDueDate('');
  }

  function toggleTask(id: string) {
    setTasks((current) => current.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  }

  function deleteTask(id: string) {
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  function clearCompleted() {
    setTasks((current) => current.filter((task) => !task.completed));
  }

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border-[36px] border-white/10" />
        <div className="pointer-events-none absolute -bottom-28 right-40 h-56 w-56 rounded-full bg-white/5 blur-2xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" /> Your personal task space
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Make room for what matters.</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-emerald-50 sm:text-base">
              Capture the next step, keep your momentum, and let the small wins add up.
            </p>
          </div>
          <div className="flex gap-6 rounded-xl border border-white/15 bg-white/10 px-5 py-3 backdrop-blur">
            <div>
              <p className="text-2xl font-bold tabular-nums">{activeCount}</p>
              <p className="text-xs text-white/75">to do</p>
            </div>
            <div className="h-10 w-px bg-white/20" />
            <div>
              <p className="text-2xl font-bold tabular-nums">{completedCount}</p>
              <p className="text-xs text-white/75">done</p>
            </div>
          </div>
        </div>
        <div className="relative mt-7">
          <div className="mb-2 flex items-center justify-between text-xs text-white/80">
            <span>Today's momentum</span><span>{progress}% complete</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-black/15">
            <div className="h-full rounded-full bg-white transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </section>

      <section className="card p-4 sm:p-5">
        <form onSubmit={addTask}>
          <label htmlFor="new-task" className="mb-2 block text-sm font-semibold text-secondary-800 dark:text-secondary-100">
            Add a task
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Plus className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary-400" aria-hidden="true" />
              <input
                id="new-task"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="What would you like to get done?"
                maxLength={180}
                className="input-base pl-9"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:flex">
              <label className="sr-only" htmlFor="task-priority">Priority</label>
              <select
                id="task-priority"
                value={priority}
                onChange={(event) => setPriority(event.target.value as Priority)}
                className="input-base sm:w-32"
              >
                <option value="low">Low priority</option>
                <option value="medium">Medium</option>
                <option value="high">High priority</option>
              </select>
              <label className="sr-only" htmlFor="task-due-date">Due date</label>
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                min={today}
                onChange={(event) => setDueDate(event.target.value)}
                aria-label="Due date"
                className="input-base sm:w-40"
              />
            </div>
            <button type="submit" disabled={!title.trim()} className="btn-primary disabled:cursor-not-allowed disabled:opacity-50">
              <Plus className="h-4 w-4" /> Add task
            </button>
          </div>
        </form>
      </section>

      <section className="card overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-secondary-200 p-4 dark:border-secondary-800 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-secondary-100 p-1 dark:bg-secondary-800" role="tablist" aria-label="Filter tasks">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={filter === item.id}
                onClick={() => setFilter(item.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${filter === item.id
                  ? 'bg-white text-secondary-900 shadow-sm dark:bg-secondary-700 dark:text-white'
                  : 'text-secondary-500 hover:text-secondary-800 dark:text-secondary-400 dark:hover:text-white'}`}
              >
                {item.label}
                {item.id === 'all' && <span className="ml-1.5 text-secondary-400">{tasks.length}</span>}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <div className="relative min-w-0 flex-1 sm:w-52 sm:flex-none">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary-400" aria-hidden="true" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search tasks"
                aria-label="Search tasks"
                className="input-base py-1.5 pl-9 pr-8"
              />
              {query && (
                <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-secondary-400 hover:text-secondary-700">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            {completedCount > 0 && (
              <button type="button" onClick={clearCompleted} className="shrink-0 text-xs font-medium text-secondary-500 hover:text-rose-600 dark:hover:text-rose-400">
                Clear done
              </button>
            )}
          </div>
        </div>

        <div className="divide-y divide-secondary-100 dark:divide-secondary-800">
          {visibleTasks.map((task) => {
            const overdue = !task.completed && task.dueDate && task.dueDate < today;
            return (
              <article key={task.id} className="group flex items-center gap-3 px-4 py-4 transition-colors hover:bg-secondary-50/80 dark:hover:bg-secondary-800/30 sm:px-5">
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  aria-label={task.completed ? `Mark ${task.title} as not done` : `Complete ${task.title}`}
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all ${task.completed
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : 'border-secondary-300 text-transparent hover:border-emerald-500 hover:text-emerald-500 dark:border-secondary-600'}`}
                >
                  {task.completed ? <Check className="h-3.5 w-3.5" /> : <Circle className="h-3 w-3" />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={`break-words text-sm font-medium ${task.completed ? 'text-secondary-400 line-through dark:text-secondary-500' : 'text-secondary-800 dark:text-secondary-100'}`}>
                    {task.title}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${task.priority === 'high'
                      ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400'
                      : task.priority === 'low'
                        ? 'bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400'
                        : 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400'}`}>
                      <span className="h-1 w-1 rounded-full bg-current" /> {task.priority}
                    </span>
                    {task.dueDate && (
                      <span className={`inline-flex items-center gap-1 text-[11px] ${overdue ? 'font-medium text-rose-600 dark:text-rose-400' : 'text-secondary-400'}`}>
                        <CalendarDays className="h-3 w-3" />
                        {overdue ? 'Overdue · ' : ''}{formatDueDate(task.dueDate)}
                      </span>
                    )}
                  </div>
                </div>
                {task.completed && <CheckCircle2 className="hidden h-4 w-4 shrink-0 text-emerald-500 sm:block" aria-label="Completed" />}
                <button
                  type="button"
                  onClick={() => deleteTask(task.id)}
                  aria-label={`Delete ${task.title}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-secondary-400 opacity-100 transition hover:bg-rose-50 hover:text-rose-600 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </article>
            );
          })}
        </div>

        {visibleTasks.length === 0 && (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
              {query ? <Search className="h-6 w-6" /> : filter === 'completed' ? <CheckSquare className="h-6 w-6" /> : <ListTodo className="h-6 w-6" />}
            </div>
            <h2 className="text-sm font-semibold text-secondary-800 dark:text-secondary-100">
              {query ? 'No matching tasks' : filter === 'completed' ? 'Nothing completed yet' : filter === 'active' ? 'All caught up!' : 'Your list is a blank canvas'}
            </h2>
            <p className="mt-1 max-w-xs text-xs leading-5 text-secondary-500 dark:text-secondary-400">
              {query ? 'Try another search phrase.' : filter === 'active' ? 'Enjoy the breathing room, or add a new task above.' : 'Add a task above and turn your next idea into action.'}
            </p>
          </div>
        )}

        <footer className="flex items-center justify-between border-t border-secondary-200 bg-secondary-50/70 px-4 py-3 text-xs text-secondary-500 dark:border-secondary-800 dark:bg-secondary-800/20 sm:px-5">
          <span>{activeCount} {activeCount === 1 ? 'task' : 'tasks'} left to focus on</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Saved on this device</span>
        </footer>
      </section>
      {storageError && (
        <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
          Your browser could not save changes locally. Check available storage or browser privacy settings.
        </p>
      )}
    </div>
  );
}

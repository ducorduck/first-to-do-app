import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Trash2, Plus, ListTodo, Clock, Calendar, LayoutList } from 'lucide-react';

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

type FilterType = 'all' | 'active' | 'completed';

export default function App() {
  const [todos, setTodos] = useState<Todo[]>(() => {
    const saved = localStorage.getItem('todo-list-data');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');

  useEffect(() => {
    localStorage.setItem('todo-list-data', JSON.stringify(todos));
  }, [todos]);

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() === '') return;
    
    const newTodo: Todo = {
      id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
      text: inputValue.trim(),
      completed: false,
      createdAt: Date.now(),
    };

    setTodos([newTodo, ...todos]);
    setInputValue('');
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  const activeCount = todos.filter(t => !t.completed).length;
  const completedCount = todos.length - activeCount;
  const progress = todos.length === 0 ? 0 : Math.round((completedCount / todos.length) * 100);

  const today = new Intl.DateTimeFormat('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  return (
    <div className="flex h-screen w-full bg-[#FDFDFD] text-[#1A1A1A] font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 border-r border-gray-100 flex-col p-8 bg-white hidden md:flex shrink-0">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
            <div className="w-4 h-1 bg-white rounded-full"></div>
          </div>
          <h1 className="text-xl font-semibold tracking-tight">FocusFlow</h1>
        </div>

        <nav className="space-y-1 mb-12">
          <button
            onClick={() => setFilter('all')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-md transition-colors ${
              filter === 'all'
                ? 'bg-gray-50 text-black font-medium'
                : 'text-gray-500 hover:text-black font-normal'
            }`}
          >
            <span className="flex items-center gap-3">
              <LayoutList size={16} />
              Tất cả việc cần làm
            </span>
            <span className="text-xs text-gray-400 font-normal">{todos.length}</span>
          </button>
          
          <button
            onClick={() => setFilter('active')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-md transition-colors ${
              filter === 'active'
                ? 'bg-gray-50 text-black font-medium'
                : 'text-gray-500 hover:text-black font-normal'
            }`}
          >
            <span className="flex items-center gap-3">
              <Clock size={16} />
              Đang chờ
            </span>
            <span className="text-xs text-gray-400 font-normal">{activeCount}</span>
          </button>

          <button
            onClick={() => setFilter('completed')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-md transition-colors ${
              filter === 'completed'
                ? 'bg-gray-50 text-black font-medium'
                : 'text-gray-500 hover:text-black font-normal'
            }`}
          >
            <span className="flex items-center gap-3">
              <Check size={16} />
              Đã hoàn thành
            </span>
          </button>
        </nav>

        <div className="mt-auto">
          <div className="p-4 bg-gray-50 rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Năng suất</p>
              <span className="text-xs font-bold">{progress}%</span>
            </div>
            <div className="w-full bg-gray-200 h-1 rounded-full overflow-hidden">
              <div 
                className="bg-black h-full transition-all duration-500 ease-out" 
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col pt-8 md:pt-12 relative h-full">
        <header className="flex items-center justify-between mb-10 flex-shrink-0 px-6 md:px-16">
          <div>
            <h2 className="text-3xl font-bold mb-1">
              {filter === 'all' ? 'Tất cả việc cần làm' : filter === 'active' ? 'Đang chờ xử lý' : 'Đã hoàn thành'}
            </h2>
            <p className="text-gray-400 capitalize">{today}</p>
          </div>
          {/* Mobile Filter Toggle (Optional but good for responsiveness) */}
          <div className="md:hidden flex bg-gray-100 p-1 rounded-xl">
            {(['all', 'active', 'completed'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  filter === f
                    ? 'bg-white text-black shadow-sm'
                    : 'text-gray-500'
                }`}
              >
                {f === 'all' ? 'Tất cả' : f === 'active' ? 'Đang chờ' : 'Đã xong'}
              </button>
            ))}
          </div>
        </header>

        {/* Task List */}
        <section className="flex-1 overflow-y-auto min-h-0 space-y-3 pb-32 px-6 md:px-16">
          <AnimatePresence initial={false} mode="popLayout">
            {filteredTodos.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex flex-col items-center justify-center h-[200px] text-gray-400 space-y-3"
              >
                <div className="w-16 h-16 rounded-full border-2 border-dashed border-gray-200 flex items-center justify-center mb-2">
                  <ListTodo size={24} className="text-gray-300" />
                </div>
                <p className="text-sm border border-gray-100 px-4 py-2 rounded-full shadow-sm bg-white">Không có nhiệm vụ nào!</p>
              </motion.div>
            ) : (
              <div className="space-y-3">
                {filteredTodos.map(todo => (
                  <motion.div
                    key={todo.id}
                    layout
                    initial={{ opacity: 0, y: 15, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95, fill: "forwards" }}
                    transition={{ duration: 0.2 }}
                    className={`group flex items-center gap-4 p-4 rounded-xl border transition-all ${
                      todo.completed 
                        ? 'border-transparent opacity-50' 
                        : 'border-transparent hover:border-gray-100 hover:bg-white hover:shadow-sm'
                    }`}
                  >
                    <button
                      onClick={() => toggleTodo(todo.id)}
                      className={`w-6 h-6 rounded-full flex shrink-0 items-center justify-center cursor-pointer transition-all ${
                        todo.completed
                          ? 'bg-black border-2 border-black'
                          : 'border-2 border-gray-200 hover:border-black group-hover:border-black'
                      }`}
                    >
                      {todo.completed ? (
                         <Check size={12} strokeWidth={3} className="text-white" />
                      ) : (
                        <div className="w-2 h-2 bg-black rounded-full opacity-0 hover:opacity-10 group-hover:opacity-10 transition-opacity"></div>
                      )}
                    </button>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className={`text-base font-medium truncate transition-colors ${
                          todo.completed ? 'text-gray-900 line-through' : 'text-[#1A1A1A]'
                      }`}>
                        {todo.text}
                      </h3>
                    </div>

                    <button
                      onClick={() => deleteTodo(todo.id)}
                      className={`p-1.5 text-gray-300 hover:text-red-500 rounded-lg transition-all focus:opacity-100 ${
                        todo.completed ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                      }`}
                      title="Xóa"
                    >
                      <Trash2 size={16} />
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
        </section>

        {/* Quick Entry */}
        <footer className="absolute bottom-0 left-0 right-0 px-6 md:px-16 py-8 bg-gradient-to-t from-[#FDFDFD] via-[#FDFDFD] to-[#FDFDFD]/0">
          <form onSubmit={addTodo} className="relative max-w-4xl mx-auto shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Nhấn '/' để thêm nhanh công việc..."
              className="w-full bg-white border border-gray-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-black transition-all outline-none"
              maxLength={100}
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 group cursor-pointer disabled:opacity-50"
            >
              <span className={`text-[10px] border px-1.5 py-0.5 rounded font-medium transition-all ${
                inputValue.trim() 
                  ? 'border-black text-black bg-white group-hover:bg-black group-hover:text-white' 
                  : 'border-gray-200 text-gray-400 bg-white'
              }`}>Enter</span>
            </button>
          </form>
        </footer>
      </main>
    </div>
  );
}

'use client'; // React Hook(useState, useEffect)을 사용하기 위해 클라이언트 컴포넌트로 지정합니다.

/* 2025년 10월 19일 */


import { useEffect, useState } from 'react';
import { supabase } from '@/utils/supabase/client'; // Supabase 클라이언트 인스턴스를 가져옵니다.
import { Todo } from '@/types'; // Todo 데이터 타입을 가져옵니다.

export default function HomePage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  // [수정 완료] newTask와 setNewTask 변수명을 명시합니다.
  const [newTask, setNewTask] = useState('');
  
  // 컴포넌트가 처음 마운트될 때 Supabase에서 할 일 목록을 가져오는 Effect Hook
  useEffect(() => {
    const fetchTodos = async () => {
      const { data, error } = await supabase
        .from('todos')
        .select('*')
        .order('created_at', { ascending: false }); // 최신순으로 정렬
        
      if (error) {
        console.error('Error fetching todos:', error);
      } else if (data) {
        setTodos(data); // 가져온 데이터로 상태를 업데이트합니다.
      }
    };

    fetchTodos();
  }, []);

  // 새 할 일을 추가하는 폼 제출(submit) 이벤트 핸들러
  const handleAddTask = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // 페이지 새로고침 방지
    if (newTask.trim() === '') return; // 내용이 없으면 추가하지 않음
    
    const { data, error } = await supabase
      .from('todos')
      .insert({ task: newTask.trim() })
      .select()
      .single();
      
    if (error) {
      console.error('Error adding task:', error);
    } else if (data) {
      // 기존 목록의 맨 앞에 새로 추가된 할 일을 더해 UI를 즉시 업데이트합니다.
      setTodos([data, ...todos]);
      setNewTask(''); // 입력 필드를 초기화합니다.
    }
  };

  // 할 일의 완료/미완료 상태를 변경하는 이벤트 핸들러
  const handleToggleComplete = async (id: number, currentStatus: boolean) => {
    const { error } = await supabase
      .from('todos')
      .update({ is_completed: !currentStatus }) // 현재 상태의 반대 값으로 업데이트
      .eq('id', id); // id가 일치하는 항목만 업데이트
      
    if (error) {
      console.error('Error updating task:', error);
    } else {
      // 로컬 상태를 직접 수정하여 UI를 즉시 업데이트합니다.
      setTodos(
        todos.map((todo) =>
          todo.id === id ? { ...todo, is_completed: !currentStatus } : todo
        )
      );
    }
  };

  // 할 일을 삭제하는 이벤트 핸들러
  const handleDeleteTask = async (id: number) => {
    const { error } = await supabase.from('todos').delete().eq('id', id); // id가 일치하는 항목만 삭제
    
    if (error) {
      console.error('Error deleting task:', error);
    } else {
      // 로컬 상태에서 해당 id를 가진 할 일을 제외하고 UI를 업데이트합니다.
      setTodos(todos.filter((todo) => todo.id !== id));
    }
  };
 
  // 화면에 렌더링될 TSX (TypeScript + JSX) 코드
  return (
    <main className="flex flex-col items-center min-h-screen p-8 bg-gray-100">
      <div className="w-full max-w-2xl">
        <h1 className="text-4xl font-bold text-center text-gray-800 mb-6">
          My Todo List
        </h1>
        
        <form onSubmit={handleAddTask} className="flex gap-2 mb-6">
          <input
            type="text"
            placeholder="Add a new task..."
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            className="flex-grow p-3 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          
          <button
            type="submit"
            className="px-6 py-3 font-semibold text-white bg-blue-600 rounded-lg shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Add
          </button>
        </form>

        <ul className="space-y-3">
          {todos.map((todo) => (
            <li
              key={todo.id}
              className="flex items-center justify-between p-4 bg-white rounded-lg shadow-sm"
            >
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={todo.is_completed}
                  onChange={() =>
                    handleToggleComplete(todo.id, todo.is_completed)
                  }
                  className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span
                  className={`text-lg ${
                    todo.is_completed
                      ? 'line-through text-gray-400'
                      : 'text-gray-800'
                  }`}
                >
                  {todo.task}
                </span>
              </div>
              <button
                onClick={() => handleDeleteTask(todo.id)}
                className="text-red-500 hover:text-red-700 font-semibold"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
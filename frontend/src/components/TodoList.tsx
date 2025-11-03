'use client';

import { useQuery, useMutation } from '@apollo/client';
import {
  GET_TODOS,
  CREATE_TODO,
  COMPLETE_TODO,
  UNCOMPLETE_TODO,
  DELETE_TODO,
  GET_TODO_STATISTICS
} from '@/lib/queries';
import { useState } from 'react';

interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
  estimatedMinutes?: number | null;
  actualMinutes?: number | null;
}

interface TodoEdge {
  cursor: string;
  node: Todo;
}

interface TodoConnection {
  edges: TodoEdge[];
  pageInfo: {
    hasNextPage: boolean;
    hasPreviousPage: boolean;
    startCursor?: string | null;
    endCursor?: string | null;
  };
  totalCount: number;
}

interface UserError {
  message: string;
  field?: string | null;
  code: string;
}

export default function TodoList() {
  const [newTodoTitle, setNewTodoTitle] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState('');

  // ページネーション付きでTodoを取得
  const { loading, error, data, refetch, fetchMore } = useQuery<{ todos: TodoConnection }>(GET_TODOS, {
    variables: {
      first: 10,
      sort: { field: 'CREATED_AT', order: 'DESC' }
    }
  });

  // 統計情報を取得
  const { data: statsData } = useQuery(GET_TODO_STATISTICS);

  // Mutations
  const [createTodo] = useMutation(CREATE_TODO);
  const [completeTodo] = useMutation(COMPLETE_TODO);
  const [uncompleteTodo] = useMutation(UNCOMPLETE_TODO);
  const [deleteTodo] = useMutation(DELETE_TODO);

  const handleAddTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodoTitle.trim()) return;

    try {
      const result = await createTodo({
        variables: {
          input: {
            title: newTodoTitle,
            estimatedMinutes: estimatedMinutes ? parseInt(estimatedMinutes) : null
          }
        },
      });

      // エラーチェック
      if (result.data?.createTodo?.userErrors?.length > 0) {
        const errors = result.data.createTodo.userErrors;
        console.error('Validation errors:', errors);
        alert(errors.map((e: UserError) => e.message).join('\n'));
        return;
      }

      setNewTodoTitle('');
      setEstimatedMinutes('');
      refetch();
    } catch (err) {
      console.error('Error adding todo:', err);
    }
  };

  const handleToggleTodo = async (todo: Todo) => {
    try {
      const mutation = todo.completed ? uncompleteTodo : completeTodo;
      const result = await mutation({
        variables: { id: todo.id },
      });

      const mutationName = todo.completed ? 'uncompleteTodo' : 'completeTodo';

      // エラーチェック
      if (result.data?.[mutationName]?.userErrors?.length > 0) {
        const errors = result.data[mutationName].userErrors;
        console.error('Validation errors:', errors);
        alert(errors.map((e: UserError) => e.message).join('\n'));
        return;
      }

      refetch();
    } catch (err) {
      console.error('Error toggling todo:', err);
    }
  };

  const handleDeleteTodo = async (id: string) => {
    if (!confirm('このTodoを削除しますか？')) return;

    try {
      const result = await deleteTodo({ variables: { id } });

      // エラーチェック
      if (result.data?.deleteTodo?.userErrors?.length > 0) {
        const errors = result.data.deleteTodo.userErrors;
        console.error('Validation errors:', errors);
        alert(errors.map((e: UserError) => e.message).join('\n'));
        return;
      }

      refetch();
    } catch (err) {
      console.error('Error deleting todo:', err);
    }
  };

  const loadMore = () => {
    if (data?.todos.pageInfo.hasNextPage) {
      fetchMore({
        variables: {
          after: data.todos.pageInfo.endCursor,
        },
        updateQuery: (prev, { fetchMoreResult }) => {
          if (!fetchMoreResult) return prev;
          return {
            todos: {
              ...fetchMoreResult.todos,
              edges: [...prev.todos.edges, ...fetchMoreResult.todos.edges],
            },
          };
        },
      });
    }
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;
  if (error) return <div className="text-center py-8 text-red-500">Error: {error.message}</div>;

  const todos = data?.todos.edges.map(edge => edge.node) || [];

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8 text-center">📝 GraphQL Todo List (Best Practices)</h1>

      {/* 統計情報 */}
      {statsData?.todoStatistics && (
        <div className="mb-8 p-4 bg-gray-50 rounded-lg">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold">{statsData.todoStatistics.totalCount}</div>
              <div className="text-sm text-gray-600">Total</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-500">
                {statsData.todoStatistics.completedCount}
              </div>
              <div className="text-sm text-gray-600">Completed</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-500">
                {statsData.todoStatistics.incompleteCount}
              </div>
              <div className="text-sm text-gray-600">Incomplete</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-500">
                {(statsData.todoStatistics.completionRate * 100).toFixed(1)}%
              </div>
              <div className="text-sm text-gray-600">Completion Rate</div>
            </div>
          </div>
        </div>
      )}

      {/* Todo追加フォーム */}
      <form onSubmit={handleAddTodo} className="mb-8 p-4 bg-white border border-gray-200 rounded-lg">
        <div className="space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={newTodoTitle}
              onChange={(e) => setNewTodoTitle(e.target.value)}
              placeholder="新しいTodoを追加..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="number"
              value={estimatedMinutes}
              onChange={(e) => setEstimatedMinutes(e.target.value)}
              placeholder="推定時間（分）"
              min="1"
              max="480"
              className="w-32 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              追加
            </button>
          </div>
        </div>
      </form>

      {/* Todoリスト */}
      <div className="space-y-2">
        {todos.map((todo) => (
          <div
            key={todo.id}
            className="flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
          >
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => handleToggleTodo(todo)}
              className="w-5 h-5 cursor-pointer"
            />
            <div className="flex-1">
              <span
                className={`${
                  todo.completed ? 'line-through text-gray-400' : 'text-gray-800'
                }`}
              >
                {todo.title}
              </span>
              {todo.estimatedMinutes && (
                <span className="ml-2 text-sm text-gray-500">
                  ({todo.estimatedMinutes}分)
                </span>
              )}
              <div className="text-xs text-gray-400 mt-1">
                作成: {new Date(todo.createdAt).toLocaleString('ja-JP')}
                {todo.updatedAt !== todo.createdAt && (
                  <span> | 更新: {new Date(todo.updatedAt).toLocaleString('ja-JP')}</span>
                )}
              </div>
            </div>
            <button
              onClick={() => handleDeleteTodo(todo.id)}
              className="px-3 py-1 text-sm text-red-500 hover:bg-red-50 rounded transition-colors"
            >
              削除
            </button>
          </div>
        ))}
      </div>

      {/* ページネーション */}
      {data?.todos.pageInfo.hasNextPage && (
        <div className="mt-6 text-center">
          <button
            onClick={loadMore}
            className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            もっと読み込む
          </button>
        </div>
      )}

      {todos.length === 0 && (
        <div className="text-center text-gray-500 py-8">
          Todoはまだありません。上記から追加してください！
        </div>
      )}

      {/* 総数表示 */}
      {data?.todos.totalCount !== undefined && (
        <div className="mt-4 text-center text-sm text-gray-500">
          全{data.todos.totalCount}件中 {todos.length}件を表示
        </div>
      )}
    </div>
  );
}
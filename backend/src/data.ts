import { Todo, TodoFilter, TodoSort, TodoSortField, TodoStatus, SortOrder } from './types.js';

// モックデータ（後でTursoなどのDBに置き換え可能）
export const todos: Todo[] = [
  {
    id: '1',
    title: 'Learn GraphQL',
    completed: true,
    createdAt: new Date('2024-01-01').toISOString(),
    updatedAt: new Date('2024-01-01').toISOString(),
    estimatedMinutes: 120,
    actualMinutes: 150,
  },
  {
    id: '2',
    title: 'Build Apollo Server',
    completed: true,
    createdAt: new Date('2024-01-02').toISOString(),
    updatedAt: new Date('2024-01-03').toISOString(),
    estimatedMinutes: 180,
    actualMinutes: 200,
  },
  {
    id: '3',
    title: 'Create Next.js frontend',
    completed: false,
    createdAt: new Date('2024-01-03').toISOString(),
    updatedAt: new Date('2024-01-03').toISOString(),
    estimatedMinutes: 240,
    actualMinutes: null,
  },
];

let nextId = 4;

export const generateId = (): string => {
  return String(nextId++);
};

// フィルタリング関数
export const filterTodos = (todos: Todo[], filter?: TodoFilter | null): Todo[] => {
  if (!filter) return todos;

  let filtered = [...todos];

  // ステータスフィルター
  if (filter.status && filter.status !== TodoStatus.ALL) {
    filtered = filtered.filter(todo => {
      if (filter.status === TodoStatus.COMPLETED) return todo.completed;
      if (filter.status === TodoStatus.INCOMPLETE) return !todo.completed;
      return true;
    });
  }

  // テキスト検索
  if (filter.searchText) {
    const searchLower = filter.searchText.toLowerCase();
    filtered = filtered.filter(todo =>
      todo.title.toLowerCase().includes(searchLower)
    );
  }

  // 日付フィルター
  if (filter.createdAfter) {
    const afterDate = new Date(filter.createdAfter);
    filtered = filtered.filter(todo =>
      new Date(todo.createdAt) >= afterDate
    );
  }

  if (filter.createdBefore) {
    const beforeDate = new Date(filter.createdBefore);
    filtered = filtered.filter(todo =>
      new Date(todo.createdAt) <= beforeDate
    );
  }

  return filtered;
};

// ソート関数
export const sortTodos = (todos: Todo[], sort?: TodoSort | null): Todo[] => {
  if (!sort) {
    // デフォルトは作成日の降順
    return todos.sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  const sorted = [...todos];
  const order = sort.order === SortOrder.ASC ? 1 : -1;

  sorted.sort((a, b) => {
    let comparison = 0;

    switch (sort.field) {
      case TodoSortField.CREATED_AT:
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        break;
      case TodoSortField.UPDATED_AT:
        comparison = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
        break;
      case TodoSortField.TITLE:
        comparison = a.title.localeCompare(b.title);
        break;
    }

    return comparison * order;
  });

  return sorted;
};

// ページネーション関数
export const paginateTodos = (
  todos: Todo[],
  first?: number | null,
  after?: string | null,
  last?: number | null,
  before?: string | null
): {
  paginatedTodos: Todo[],
  startIndex: number,
  endIndex: number
} => {
  let startIndex = 0;
  let endIndex = todos.length;

  // After カーソル処理
  if (after) {
    const afterIndex = todos.findIndex(t => t.id === after);
    if (afterIndex >= 0) {
      startIndex = afterIndex + 1;
    }
  }

  // Before カーソル処理
  if (before) {
    const beforeIndex = todos.findIndex(t => t.id === before);
    if (beforeIndex >= 0) {
      endIndex = beforeIndex;
    }
  }

  // First/Last 処理
  if (first !== null && first !== undefined) {
    endIndex = Math.min(startIndex + first, endIndex);
  } else if (last !== null && last !== undefined) {
    startIndex = Math.max(endIndex - last, startIndex);
  }

  return {
    paginatedTodos: todos.slice(startIndex, endIndex),
    startIndex,
    endIndex
  };
};
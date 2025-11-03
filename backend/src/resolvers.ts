import { GraphQLScalarType, Kind } from 'graphql';
import {
  todos,
  generateId,
  filterTodos,
  sortTodos,
  paginateTodos
} from './data.js';
import {
  Todo,
  CreateTodoInput,
  UpdateTodoInput,
  CreateTodoPayload,
  UpdateTodoPayload,
  CompleteTodoPayload,
  UncompleteTodoPayload,
  DeleteTodoPayload,
  DeleteTodosPayload,
  TodoConnection,
  TodoEdge,
  PageInfo,
  TodoFilter,
  TodoSort,
  ErrorCode,
  UserError,
  validateTitle,
  validateEstimatedMinutes,
  encodeCursor,
  decodeCursor,
  TodoStatistics,
  Context
} from './types.js';

// =====================================
// カスタムスカラー型
// =====================================

const dateTimeScalar = new GraphQLScalarType({
  name: 'DateTime',
  description: 'ISO 8601形式の日時文字列',
  serialize(value: unknown): string {
    if (value instanceof Date) {
      return value.toISOString();
    } else if (typeof value === 'string') {
      // 既にISO文字列の場合はそのまま返す
      return value;
    }
    throw new Error('DateTimeスカラーはDate型または文字列である必要があります');
  },
  parseValue(value: unknown): string {
    if (typeof value === 'string') {
      // ISO文字列の妥当性検証
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        throw new Error('有効なISO 8601日時文字列ではありません');
      }
      return value;
    }
    throw new Error('DateTimeスカラーは文字列である必要があります');
  },
  parseLiteral(ast: any): string {
    if (ast.kind === Kind.STRING) {
      const date = new Date(ast.value);
      if (isNaN(date.getTime())) {
        throw new Error('有効なISO 8601日時文字列ではありません');
      }
      return ast.value;
    }
    throw new Error('DateTimeスカラーは文字列リテラルである必要があります');
  }
});

// =====================================
// Resolvers
// =====================================

export const resolvers = {
  DateTime: dateTimeScalar,

  // =====================================
  // Query Resolvers
  // =====================================
  Query: {
    todos: (
      _parent: unknown,
      args: {
        first?: number | null;
        after?: string | null;
        last?: number | null;
        before?: string | null;
        filter?: TodoFilter | null;
        sort?: TodoSort | null;
      },
      _context: Context
    ): TodoConnection => {
      // 1. フィルタリング
      let processedTodos = filterTodos(todos, args.filter);

      // 2. ソート
      processedTodos = sortTodos(processedTodos, args.sort);

      // 3. ページネーション
      const afterId = args.after ? decodeCursor(args.after) : null;
      const beforeId = args.before ? decodeCursor(args.before) : null;

      const { paginatedTodos, startIndex, endIndex } = paginateTodos(
        processedTodos,
        args.first,
        afterId,
        args.last,
        beforeId
      );

      // 4. Connectionの構築
      const edges: TodoEdge[] = paginatedTodos.map(todo => ({
        cursor: encodeCursor(todo.id),
        node: todo
      }));

      const pageInfo: PageInfo = {
        hasNextPage: endIndex < processedTodos.length,
        hasPreviousPage: startIndex > 0,
        startCursor: edges.length > 0 ? edges[0].cursor : null,
        endCursor: edges.length > 0 ? edges[edges.length - 1].cursor : null
      };

      return {
        edges,
        pageInfo,
        totalCount: processedTodos.length
      };
    },

    todo: (_parent: unknown, args: { id: string }): Todo | null => {
      return todos.find(todo => todo.id === args.id) || null;
    },

    todoStatistics: (): TodoStatistics => {
      const totalCount = todos.length;
      const completedCount = todos.filter(t => t.completed).length;
      const incompleteCount = totalCount - completedCount;
      const completionRate = totalCount > 0 ? completedCount / totalCount : 0;

      const totalEstimatedMinutes = todos.reduce(
        (sum, todo) => sum + (todo.estimatedMinutes || 0),
        0
      );

      const totalActualMinutes = todos.reduce(
        (sum, todo) => sum + (todo.actualMinutes || 0),
        0
      );

      return {
        totalCount,
        completedCount,
        incompleteCount,
        completionRate,
        totalEstimatedMinutes,
        totalActualMinutes
      };
    },
  },

  // =====================================
  // Mutation Resolvers
  // =====================================
  Mutation: {
    createTodo: (
      _parent: unknown,
      args: { input: CreateTodoInput },
      _context: Context
    ): CreateTodoPayload => {
      const userErrors: UserError[] = [];

      // バリデーション
      const titleError = validateTitle(args.input.title);
      if (titleError) {
        userErrors.push(titleError);
      }

      const minutesError = validateEstimatedMinutes(args.input.estimatedMinutes);
      if (minutesError) {
        userErrors.push(minutesError);
      }

      if (userErrors.length > 0) {
        return { todo: null, userErrors };
      }

      // Todo作成
      const now = new Date().toISOString();
      const newTodo = {
        id: generateId(),
        title: args.input.title,
        completed: false,
        createdAt: now,
        updatedAt: now,
        estimatedMinutes: args.input.estimatedMinutes || null,
        actualMinutes: null,
      };

      todos.push(newTodo);

      return {
        todo: newTodo,
        userErrors: []
      };
    },

    updateTodo: (
      _parent: unknown,
      args: { input: UpdateTodoInput },
      _context: Context
    ): UpdateTodoPayload => {
      const userErrors: UserError[] = [];

      // 存在確認
      const todo = todos.find(t => t.id === args.input.id);
      if (!todo) {
        userErrors.push({
          message: `ID ${args.input.id} のTodoが見つかりません`,
          field: 'id',
          code: ErrorCode.NOT_FOUND
        });
        return { todo: null, userErrors };
      }

      // バリデーション
      if (args.input.title !== undefined && args.input.title !== null) {
        const titleError = validateTitle(args.input.title);
        if (titleError) {
          userErrors.push(titleError);
        }
      }

      const minutesError = validateEstimatedMinutes(args.input.estimatedMinutes);
      if (minutesError) {
        userErrors.push(minutesError);
      }

      if (userErrors.length > 0) {
        return { todo: null, userErrors };
      }

      // 更新実行
      if (args.input.title !== undefined && args.input.title !== null) {
        todo.title = args.input.title;
      }
      if (args.input.estimatedMinutes !== undefined) {
        todo.estimatedMinutes = args.input.estimatedMinutes;
      }
      if (args.input.actualMinutes !== undefined) {
        todo.actualMinutes = args.input.actualMinutes;
      }

      todo.updatedAt = new Date().toISOString();

      return {
        todo,
        userErrors: []
      };
    },

    completeTodo: (
      _parent: unknown,
      args: { id: string },
      _context: Context
    ): CompleteTodoPayload => {
      const userErrors: UserError[] = [];

      const todo = todos.find(t => t.id === args.id);
      if (!todo) {
        userErrors.push({
          message: `ID ${args.id} のTodoが見つかりません`,
          field: 'id',
          code: ErrorCode.NOT_FOUND
        });
        return { todo: null, userErrors };
      }

      if (todo.completed) {
        userErrors.push({
          message: 'このTodoは既に完了しています',
          field: 'id',
          code: ErrorCode.VALIDATION_ERROR
        });
        return { todo: null, userErrors };
      }

      todo.completed = true;
      todo.updatedAt = new Date().toISOString();

      return {
        todo,
        userErrors: []
      };
    },

    uncompleteTodo: (
      _parent: unknown,
      args: { id: string },
      _context: Context
    ): UncompleteTodoPayload => {
      const userErrors: UserError[] = [];

      const todo = todos.find(t => t.id === args.id);
      if (!todo) {
        userErrors.push({
          message: `ID ${args.id} のTodoが見つかりません`,
          field: 'id',
          code: ErrorCode.NOT_FOUND
        });
        return { todo: null, userErrors };
      }

      if (!todo.completed) {
        userErrors.push({
          message: 'このTodoは既に未完了状態です',
          field: 'id',
          code: ErrorCode.VALIDATION_ERROR
        });
        return { todo: null, userErrors };
      }

      todo.completed = false;
      todo.updatedAt = new Date().toISOString();

      return {
        todo,
        userErrors: []
      };
    },

    deleteTodo: (
      _parent: unknown,
      args: { id: string },
      _context: Context
    ): DeleteTodoPayload => {
      const userErrors: UserError[] = [];

      const index = todos.findIndex(t => t.id === args.id);
      if (index === -1) {
        userErrors.push({
          message: `ID ${args.id} のTodoが見つかりません`,
          field: 'id',
          code: ErrorCode.NOT_FOUND
        });
        return { deletedTodoId: null, userErrors };
      }

      todos.splice(index, 1);

      return {
        deletedTodoId: args.id,
        userErrors: []
      };
    },

    deleteTodos: (
      _parent: unknown,
      args: { ids: string[] },
      _context: Context
    ): DeleteTodosPayload => {
      const userErrors: UserError[] = [];
      const deletedIds: string[] = [];
      const notFoundIds: string[] = [];

      // 各IDの存在確認
      args.ids.forEach(id => {
        const index = todos.findIndex(t => t.id === id);
        if (index === -1) {
          notFoundIds.push(id);
        } else {
          deletedIds.push(id);
        }
      });

      // 見つからないIDがある場合はエラー
      if (notFoundIds.length > 0) {
        userErrors.push({
          message: `次のIDのTodoが見つかりません: ${notFoundIds.join(', ')}`,
          code: ErrorCode.NOT_FOUND
        });
      }

      // 削除実行（見つかったものだけ）
      deletedIds.forEach(id => {
        const index = todos.findIndex(t => t.id === id);
        if (index !== -1) {
          todos.splice(index, 1);
        }
      });

      return {
        deletedTodoIds: deletedIds,
        userErrors
      };
    },
  },
};
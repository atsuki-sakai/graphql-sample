// =====================================
// 基本エンティティ
// =====================================

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
  estimatedMinutes?: number | null;
  actualMinutes?: number | null;
}

// =====================================
// エラー関連
// =====================================

export enum ErrorCode {
  NOT_FOUND = 'NOT_FOUND',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  UNAUTHORIZED = 'UNAUTHORIZED',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
}

export interface UserError {
  message: string;
  field?: string | null;
  code: ErrorCode;
}

export interface ValidationError {
  message: string;
  code: ErrorCode;
  field: string;
  value?: string | null;
}

export interface NotFoundError {
  message: string;
  code: ErrorCode;
  resourceId: string;
}

// =====================================
// ページネーション
// =====================================

export interface PageInfo {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  startCursor?: string | null;
  endCursor?: string | null;
}

export interface TodoEdge {
  cursor: string;
  node: Todo;
}

export interface TodoConnection {
  edges: TodoEdge[];
  pageInfo: PageInfo;
  totalCount: number;
}

// =====================================
// フィルターとソート
// =====================================

export enum TodoStatus {
  ALL = 'ALL',
  COMPLETED = 'COMPLETED',
  INCOMPLETE = 'INCOMPLETE',
}

export interface TodoFilter {
  status?: TodoStatus | null;
  searchText?: string | null;
  createdAfter?: string | null;
  createdBefore?: string | null;
}

export enum SortOrder {
  ASC = 'ASC',
  DESC = 'DESC',
}

export enum TodoSortField {
  CREATED_AT = 'CREATED_AT',
  UPDATED_AT = 'UPDATED_AT',
  TITLE = 'TITLE',
}

export interface TodoSort {
  field: TodoSortField;
  order: SortOrder;
}

// =====================================
// 統計情報
// =====================================

export interface TodoStatistics {
  totalCount: number;
  completedCount: number;
  incompleteCount: number;
  completionRate: number;
  totalEstimatedMinutes: number;
  totalActualMinutes: number;
}

// =====================================
// Input Types
// =====================================

export interface CreateTodoInput {
  title: string;
  estimatedMinutes?: number | null;
}

export interface UpdateTodoInput {
  id: string;
  title?: string | null;
  estimatedMinutes?: number | null;
  actualMinutes?: number | null;
}

// =====================================
// Payload Types
// =====================================

export interface CreateTodoPayload {
  todo?: Todo | null;
  userErrors: UserError[];
}

export interface UpdateTodoPayload {
  todo?: Todo | null;
  userErrors: UserError[];
}

export interface CompleteTodoPayload {
  todo?: Todo | null;
  userErrors: UserError[];
}

export interface UncompleteTodoPayload {
  todo?: Todo | null;
  userErrors: UserError[];
}

export interface DeleteTodoPayload {
  deletedTodoId?: string | null;
  userErrors: UserError[];
}

export interface DeleteTodosPayload {
  deletedTodoIds: string[];
  userErrors: UserError[];
}

// =====================================
// Resolver Context
// =====================================

export interface Context {
  // 認証情報などを将来追加可能
  userId?: string;
}

// =====================================
// ヘルパー関数の型
// =====================================

export interface PaginationArgs {
  first?: number | null;
  after?: string | null;
  last?: number | null;
  before?: string | null;
}

// ページネーション用のカーソル生成・パース
export const encodeCursor = (id: string): string => {
  return Buffer.from(id).toString('base64');
};

export const decodeCursor = (cursor: string): string => {
  return Buffer.from(cursor, 'base64').toString('ascii');
};

// バリデーションヘルパー
export const validateTitle = (title: string): UserError | null => {
  if (!title || title.trim().length === 0) {
    return {
      message: 'タイトルは必須です',
      field: 'title',
      code: ErrorCode.VALIDATION_ERROR,
    };
  }
  if (title.length > 100) {
    return {
      message: 'タイトルは100文字以内で入力してください',
      field: 'title',
      code: ErrorCode.VALIDATION_ERROR,
    };
  }
  return null;
};

export const validateEstimatedMinutes = (minutes?: number | null): UserError | null => {
  if (minutes !== undefined && minutes !== null) {
    if (minutes < 1) {
      return {
        message: '推定時間は1分以上で設定してください',
        field: 'estimatedMinutes',
        code: ErrorCode.VALIDATION_ERROR,
      };
    }
    if (minutes > 480) {
      return {
        message: '推定時間は8時間（480分）以内で設定してください',
        field: 'estimatedMinutes',
        code: ErrorCode.VALIDATION_ERROR,
      };
    }
  }
  return null;
};
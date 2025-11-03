import gql from 'graphql-tag';

export const typeDefs = gql`
  """
  Todoアイテムを表すエンティティ
  """
  type Todo implements Node {
    id: ID!
    title: String!
    completed: Boolean!
    createdAt: DateTime!
    updatedAt: DateTime!
    """
    推定作業時間（分）
    """
    estimatedMinutes: Int
    """
    実際の作業時間（分）
    """
    actualMinutes: Int
  }

  """
  グローバルに一意なIDを持つオブジェクト
  """
  interface Node {
    id: ID!
  }

  """
  エラー情報を持つインターフェース
  """
  interface Error {
    message: String!
    code: ErrorCode!
  }

  """
  エラーコードの列挙型
  """
  enum ErrorCode {
    NOT_FOUND
    VALIDATION_ERROR
    UNAUTHORIZED
    INTERNAL_ERROR
  }

  """
  バリデーションエラー
  """
  type ValidationError implements Error {
    message: String!
    code: ErrorCode!
    field: String!
    value: String
  }

  """
  リソースが見つからないエラー
  """
  type NotFoundError implements Error {
    message: String!
    code: ErrorCode!
    resourceId: ID!
  }

  """
  ユーザーエラー（操作エラー）
  """
  type UserError {
    message: String!
    field: String
    code: ErrorCode!
  }

  """
  ページ情報（Relay準拠）
  """
  type PageInfo {
    hasNextPage: Boolean!
    hasPreviousPage: Boolean!
    startCursor: String
    endCursor: String
  }

  """
  Todo接続エッジ
  """
  type TodoEdge {
    cursor: String!
    node: Todo!
  }

  """
  Todo接続（ページネーション対応）
  """
  type TodoConnection {
    edges: [TodoEdge!]!
    pageInfo: PageInfo!
    totalCount: Int!
  }

  """
  Todoの完了状態フィルター
  """
  enum TodoStatus {
    ALL
    COMPLETED
    INCOMPLETE
  }

  """
  Todo検索フィルター
  """
  input TodoFilter {
    status: TodoStatus
    searchText: String
    createdAfter: DateTime
    createdBefore: DateTime
  }

  """
  ソート順
  """
  enum SortOrder {
    ASC
    DESC
  }

  """
  Todoのソート条件
  """
  input TodoSort {
    field: TodoSortField!
    order: SortOrder!
  }

  """
  ソート可能なフィールド
  """
  enum TodoSortField {
    CREATED_AT
    UPDATED_AT
    TITLE
  }

  """
  ISO 8601形式の日時文字列
  """
  scalar DateTime

  type Query {
    """
    ページネーション対応のTodoリスト取得
    """
    todos(
      first: Int
      after: String
      last: Int
      before: String
      filter: TodoFilter
      sort: TodoSort
    ): TodoConnection!

    """
    単一のTodo取得
    """
    todo(id: ID!): Todo

    """
    統計情報の取得
    """
    todoStatistics: TodoStatistics!
  }

  """
  Todo統計情報
  """
  type TodoStatistics {
    totalCount: Int!
    completedCount: Int!
    incompleteCount: Int!
    completionRate: Float!
    totalEstimatedMinutes: Int!
    totalActualMinutes: Int!
  }

  type Mutation {
    """
    新しいTodoを作成
    """
    createTodo(input: CreateTodoInput!): CreateTodoPayload!

    """
    Todoを更新
    """
    updateTodo(input: UpdateTodoInput!): UpdateTodoPayload!

    """
    Todoを完了にマーク
    """
    completeTodo(id: ID!): CompleteTodoPayload!

    """
    Todoを未完了にマーク
    """
    uncompleteTodo(id: ID!): UncompleteTodoPayload!

    """
    Todoを削除
    """
    deleteTodo(id: ID!): DeleteTodoPayload!

    """
    複数のTodoを一括削除
    """
    deleteTodos(ids: [ID!]!): DeleteTodosPayload!
  }

  """
  Todo作成の入力
  """
  input CreateTodoInput {
    title: String!
    estimatedMinutes: Int
  }

  """
  Todo更新の入力
  """
  input UpdateTodoInput {
    id: ID!
    title: String
    estimatedMinutes: Int
    actualMinutes: Int
  }

  """
  Todo作成の結果
  """
  type CreateTodoPayload {
    todo: Todo
    userErrors: [UserError!]!
  }

  """
  Todo更新の結果
  """
  type UpdateTodoPayload {
    todo: Todo
    userErrors: [UserError!]!
  }

  """
  Todo完了の結果
  """
  type CompleteTodoPayload {
    todo: Todo
    userErrors: [UserError!]!
  }

  """
  Todo未完了化の結果
  """
  type UncompleteTodoPayload {
    todo: Todo
    userErrors: [UserError!]!
  }

  """
  Todo削除の結果
  """
  type DeleteTodoPayload {
    deletedTodoId: ID
    userErrors: [UserError!]!
  }

  """
  複数Todo削除の結果
  """
  type DeleteTodosPayload {
    deletedTodoIds: [ID!]!
    userErrors: [UserError!]!
  }

  """
  Todo作成結果（成功・失敗を型で表現）
  """
  union CreateTodoResult = CreateTodoSuccess | ValidationError

  """
  Todo作成成功
  """
  type CreateTodoSuccess {
    todo: Todo!
  }
`;
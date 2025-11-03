# GraphQL Todo API - ベストプラクティス実装

GraphQLのベストプラクティスに従って実装されたTodo管理APIです。

## 🚀 起動方法

```bash
# 開発サーバーの起動（デフォルト: port 4001）
npm run dev

# 別のポートで起動する場合
PORT=3000 npm run dev

# ビルド
npm run build

# プロダクション実行
npm start
```

## 📚 実装されたGraphQLベストプラクティス

### 1. スキーマ設計

#### ✅ ドメイン駆動の命名規則
- CRUDベースではなく、ビジネスアクションに基づいた命名
  - `createTodo` （`addTodo` ではない）
  - `completeTodo` / `uncompleteTodo` （明確な状態遷移）

#### ✅ Payloadパターン
すべてのMutationは統一されたPayload型を返します：

```graphql
type CreateTodoPayload {
  todo: Todo
  userErrors: [UserError!]!
}
```

#### ✅ エラーハンドリング
- ユーザーフレンドリーなエラーメッセージ
- フィールドレベルのエラー追跡
- エラーコードによる分類

```graphql
type UserError {
  message: String!
  field: String
  code: ErrorCode!
}
```

### 2. ページネーション（Relay準拠）

#### ✅ Connection/Edge パターン

```graphql
type TodoConnection {
  edges: [TodoEdge!]!
  pageInfo: PageInfo!
  totalCount: Int!
}
```

#### ✅ 双方向ページネーション
- Forward: `first` + `after`
- Backward: `last` + `before`

### 3. フィルタリングとソート

#### ✅ 柔軟なフィルタリング

```graphql
input TodoFilter {
  status: TodoStatus
  searchText: String
  createdAfter: DateTime
  createdBefore: DateTime
}
```

#### ✅ 複数フィールドのソート

```graphql
input TodoSort {
  field: TodoSortField!
  order: SortOrder!
}
```

### 4. 型安全性

#### ✅ カスタムスカラー型
- `DateTime`: ISO 8601形式の日時文字列

#### ✅ Nullable型の明確な扱い
- 必須フィールドには `!` を使用
- オプショナルフィールドは明示的にnullable

### 5. その他の機能

#### ✅ 統計情報の提供

```graphql
type TodoStatistics {
  totalCount: Int!
  completedCount: Int!
  incompleteCount: Int!
  completionRate: Float!
  totalEstimatedMinutes: Int!
  totalActualMinutes: Int!
}
```

#### ✅ 一括操作

```graphql
mutation {
  deleteTodos(ids: ["1", "2", "3"]) {
    deletedTodoIds
    userErrors {
      message
    }
  }
}
```

## 🔍 使用例

### Todoリストの取得（ページネーション付き）

```graphql
query GetTodos {
  todos(
    first: 10
    filter: { status: INCOMPLETE }
    sort: { field: CREATED_AT, order: DESC }
  ) {
    edges {
      cursor
      node {
        id
        title
        completed
        createdAt
        estimatedMinutes
      }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
    totalCount
  }
}
```

### Todo作成

```graphql
mutation CreateTodo {
  createTodo(input: {
    title: "GraphQLを学ぶ"
    estimatedMinutes: 120
  }) {
    todo {
      id
      title
      createdAt
    }
    userErrors {
      message
      field
      code
    }
  }
}
```

### Todo完了

```graphql
mutation CompleteTodo {
  completeTodo(id: "1") {
    todo {
      id
      completed
      updatedAt
    }
    userErrors {
      message
      code
    }
  }
}
```

### 統計情報の取得

```graphql
query GetStatistics {
  todoStatistics {
    totalCount
    completedCount
    completionRate
    totalEstimatedMinutes
    totalActualMinutes
  }
}
```

## 🏗️ アーキテクチャ

```
backend/
├── src/
│   ├── index.ts        # サーバーエントリポイント
│   ├── schema.ts       # GraphQLスキーマ定義
│   ├── resolvers.ts    # リゾルバー実装
│   ├── types.ts        # TypeScript型定義
│   └── data.ts         # データ層（モック）
└── package.json
```

## 🔧 技術スタック

- **Apollo Server v4**: GraphQLサーバー
- **TypeScript**: 型安全性
- **graphql-tag**: スキーマ定義
- **tsx**: 開発時のホットリロード

## 📈 今後の改善点

- [ ] DataLoaderによるN+1問題の解決
- [ ] Subscriptionの実装
- [ ] 実際のデータベース（Turso等）への接続
- [ ] 認証・認可の実装
- [ ] レート制限の追加
- [ ] GraphQL Shieldによるアクセス制御
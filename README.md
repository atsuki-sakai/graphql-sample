# GraphQL Todo App

Next.js 15（App Router）+ Apollo Server v4 + TypeScript + Tailwind CSSで構築されたシンプルなTODOアプリケーションです。

## 📋 技術スタック

### フロントエンド
- **Next.js 15** (App Router)
- **Apollo Client** - GraphQLクライアント
- **TypeScript**
- **Tailwind CSS**
- **React 19 RC**

### バックエンド
- **Apollo Server v4** - GraphQL API
- **TypeScript**
- **Node.js 20**
- **モックデータ**（後でTursoなどのDBに拡張可能）

### インフラ
- **Docker Compose** - コンテナオーケストレーション

## 🚀 クイックスタート

### 前提条件
- Docker Desktop がインストールされていること
- Node.js 20以上（ローカル開発の場合）

### Docker Composeで起動（推奨）

```bash
# 1. リポジトリをクローン（または配置）
cd graphql-sample

# 2. Docker Composeで起動
docker-compose up --build

# バックグラウンドで起動する場合
docker-compose up -d --build
```

起動後、以下のURLでアクセスできます：
- フロントエンド: http://localhost:3000
- GraphQL Playground: http://localhost:4000/graphql

### ローカル開発（Docker不要）

#### バックエンドの起動

```bash
cd backend
npm install
npm run dev
```

GraphQL APIが `http://localhost:4000/graphql` で起動します。

#### フロントエンドの起動

```bash
cd frontend
npm install
npm run dev
```

Next.jsアプリが `http://localhost:3000` で起動します。

## 📂 プロジェクト構造

```
graphql-sample/
├── backend/                 # Apollo Server（GraphQL API）
│   ├── src/
│   │   ├── index.ts        # サーバーエントリーポイント
│   │   ├── schema.ts       # GraphQLスキーマ定義
│   │   ├── resolvers.ts    # GraphQLリゾルバー
│   │   ├── types.ts        # TypeScript型定義
│   │   └── data.ts         # モックデータ
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/               # Next.js 15（App Router）
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx  # ルートレイアウト
│   │   │   ├── page.tsx    # ホームページ
│   │   │   └── globals.css # グローバルスタイル
│   │   ├── components/
│   │   │   ├── TodoList.tsx        # TODOリストコンポーネント
│   │   │   └── ApolloProvider.tsx  # Apollo Clientプロバイダー
│   │   └── lib/
│   │       ├── apollo-client.ts    # Apollo Client設定
│   │       └── queries.ts          # GraphQLクエリ/ミューテーション
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   └── next.config.ts
│
├── docker-compose.yml      # Docker Compose設定
└── README.md
```

## 🔧 GraphQL API

### スキーマ

```graphql
type Todo {
  id: ID!
  title: String!
  completed: Boolean!
  createdAt: String!
}

type Query {
  todos: [Todo!]!
  todo(id: ID!): Todo
}

input AddTodoInput {
  title: String!
}

input UpdateTodoInput {
  id: ID!
  title: String
  completed: Boolean
}

type Mutation {
  addTodo(input: AddTodoInput!): Todo!
  updateTodo(input: UpdateTodoInput!): Todo!
  deleteTodo(id: ID!): Boolean!
}
```

### 使用例

#### すべてのTODOを取得

```graphql
query {
  todos {
    id
    title
    completed
    createdAt
  }
}
```

#### 新しいTODOを追加

```graphql
mutation {
  addTodo(input: { title: "Buy groceries" }) {
    id
    title
    completed
    createdAt
  }
}
```

#### TODOを更新

```graphql
mutation {
  updateTodo(input: { id: "1", completed: true }) {
    id
    title
    completed
  }
}
```

#### TODOを削除

```graphql
mutation {
  deleteTodo(id: "1")
}
```

## 🎯 機能

- ✅ TODOの一覧表示
- ✅ 新しいTODOの追加
- ✅ TODOの完了/未完了の切り替え
- ✅ TODOの削除
- ✅ リアルタイムなUIの更新
- ✅ レスポンシブデザイン（Tailwind CSS）

## 🔄 データベースへの拡張（Tursoなど）

現在はメモリ上のモックデータを使用していますが、Tursoなどのデータベースに簡単に拡張できます。

### Tursoへの移行手順（例）

1. Tursoクライアントのインストール

```bash
cd backend
npm install @libsql/client
```

2. `backend/src/db.ts` でTurso接続を設定

```typescript
import { createClient } from '@libsql/client';

export const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});
```

3. `backend/src/resolvers.ts` でモックデータの代わりにDBクエリを使用

```typescript
// 例：todos取得
const result = await db.execute('SELECT * FROM todos');
return result.rows;
```

4. Docker Composeに環境変数を追加

```yaml
environment:
  - TURSO_DATABASE_URL=your_database_url
  - TURSO_AUTH_TOKEN=your_auth_token
```

## 🛑 停止方法

```bash
# Docker Composeで起動した場合
docker-compose down

# コンテナとボリュームを削除する場合
docker-compose down -v
```

## 📝 開発コマンド

### バックエンド

```bash
cd backend
npm run dev      # 開発サーバー起動（ホットリロード）
npm run build    # TypeScriptをビルド
npm start        # 本番環境で起動
```

### フロントエンド

```bash
cd frontend
npm run dev      # 開発サーバー起動
npm run build    # 本番ビルド
npm start        # 本番環境で起動
npm run lint     # ESLint実行
```

## 🐛 トラブルシューティング

### ポートが既に使用されている

```bash
# ポート3000または4000が既に使用されている場合
# 使用中のプロセスを確認
lsof -i :3000
lsof -i :4000

# プロセスを停止するか、docker-compose.ymlでポートを変更
```

### Docker Composeのエラー

```bash
# コンテナとイメージを完全にクリーンアップ
docker-compose down -v
docker system prune -a

# 再度ビルド
docker-compose up --build
```

## 📄 ライセンス

ISC

## 👤 作成者

GraphQL Todo App

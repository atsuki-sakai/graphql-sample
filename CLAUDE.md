# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

Next.js 15（App Router）+ Apollo Server v4で構築されたGraphQL TODOアプリケーション。フロントエンド（localhost:3000）とバックエンド（localhost:4000）が独立して動作し、GraphQL APIで通信します。

## 開発コマンド

### Docker環境（推奨）
```bash
# 起動
docker-compose up --build

# バックグラウンド起動
docker-compose up -d --build

# ログ確認
docker-compose logs -f backend
docker-compose logs -f frontend

# 停止
docker-compose down

# 完全クリーンアップ
docker-compose down -v
```

### ローカル開発
```bash
# バックエンド (ポート4000)
cd backend
npm install
npm run dev

# フロントエンド (ポート3000)
cd frontend
npm install
npm run dev
```

### ポート競合の解決
```bash
# ポート4000使用時のバックエンド起動
PORT=4001 npm run dev  # backend/内で実行

# ポート使用状況確認
lsof -i :3000
lsof -i :4000
```

## アーキテクチャ

### GraphQL スキーマ設計
- **Relay準拠**: Node interface、Connection/Edge パターン実装
- **エラーハンドリング**: UserError型とPayloadパターンで型安全なエラー処理
- **ページネーション**: カーソルベースページネーション（first/after, last/before）
- **フィルタリング・ソート**: TodoFilter、TodoSort入力型で柔軟な検索

### フロントエンド構成
- **Apollo Client設定**: `frontend/src/lib/apollo-client.ts` - デフォルトでlocalhost:4001を参照（ポート競合対策）
- **GraphQLクエリ**: `frontend/src/lib/queries.ts` - 全クエリ/ミューテーション定義
- **コンポーネント構成**: App Router使用、Client Componentでデータフェッチ

### バックエンド構成
- **スキーマ**: `backend/src/schema.ts` - 完全なGraphQL型定義
- **リゾルバー**: `backend/src/resolvers.ts` - ビジネスロジック実装
- **データ層**: `backend/src/data.ts` - 現在はメモリ内モックデータ（Tursoなどに移行可能）

## GraphQL API利用パターン

### ページネーション実装例
```graphql
query GetTodos($first: Int, $after: String) {
  todos(first: $first, after: $after) {
    edges {
      cursor
      node { id title completed }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}
```

### エラーハンドリングパターン
```graphql
mutation CreateTodo($input: CreateTodoInput!) {
  createTodo(input: $input) {
    todo { id title }
    userErrors {
      message
      field
      code
    }
  }
}
```

## 重要な設定

### Apollo Client エンドポイント
- 環境変数: `NEXT_PUBLIC_GRAPHQL_ENDPOINT`
- デフォルト: `http://localhost:4001/graphql`（ポート4001に注意）
- Docker Compose時: `http://localhost:4000/graphql`

### TypeScript設定
- フロントエンド: Next.js標準設定（strict mode有効）
- バックエンド: tsx watchで開発時ホットリロード

## 拡張ポイント

### データベース統合
現在のメモリ内データストアから実DBへの移行：
1. `backend/src/data.ts` を実装変更
2. リゾルバーで非同期処理を適切に実装
3. 環境変数でDB接続情報を管理

### 認証・認可
GraphQLコンテキストに認証情報を追加して、リゾルバーでアクセス制御を実装可能。

## カスタムコマンド設定

プロジェクトには`.claude/settings.local.json`で以下のコマンドが許可設定済み：
- Docker Compose操作
- npm開発コマンド
- ポート確認（lsof）
- GraphQL関連CLIツール（npx graphql）
# GraphQL Best Practices Skill

このスキルは、GraphQLのベストプラクティスに従った実装を支援し、高品質なGraphQL APIの開発を促進します。

## 🎯 目的
GraphQLスキーマ設計、クエリ/ミューテーション実装、エラーハンドリング、パフォーマンス最適化において、業界標準のベストプラクティスを適用する。

## 📋 コア原則

### 1. スキーマファースト開発
- スキーマ定義を先に行い、実装はその仕様に従う
- クライアントのユースケースを中心に設計する
- データベース構造に引きずられない

### 2. ドメイン駆動設計
- ビジネスロジックを反映した命名を使用
- CRUDではなくドメイン固有の動詞を使用
- 実装の詳細を隠蔽する

### 3. 型安全性の確保
- 厳密な型定義により実行時エラーを防ぐ
- Nullable型の使用を最小限に抑える
- カスタムスカラー型を適切に定義

## 🏗️ スキーマ設計

### 基本構造
```graphql
# ✅ Good: ドメインに基づいた命名
type Mutation {
  registerUser(input: RegisterUserInput!): RegisterUserPayload!
  publishArticle(input: PublishArticleInput!): PublishArticlePayload!
}

# ❌ Bad: CRUD操作的な命名
type Mutation {
  createUser(input: CreateUserInput!): User
  updateArticle(input: UpdateArticleInput!): Article
}
```

### Union Types によるエラーハンドリング
```graphql
# ✅ Good: Union Types で型安全なエラーハンドリング
union RegisterUserResult = RegisterUserSuccess | UserAlreadyExists | ValidationError

type RegisterUserSuccess {
  user: User!
  token: String!
}

type UserAlreadyExists implements Error {
  message: String!
  email: String!
}

# ❌ Bad: エラーを例外として扱う
type Mutation {
  registerUser(input: RegisterUserInput!): User # エラーは例外で処理
}
```

### Payload パターン
```graphql
# ✅ Good: 拡張性のあるPayload型
type PublishArticlePayload {
  article: Article
  userErrors: [UserError!]!
}

# ❌ Bad: エンティティを直接返す
type Mutation {
  publishArticle(input: PublishArticleInput!): Article
}
```

### Connection パターン（ページネーション）
```graphql
# ✅ Good: Relay Specification準拠
type ArticleConnection {
  edges: [ArticleEdge!]!
  pageInfo: PageInfo!
  totalCount: Int!
}

type ArticleEdge {
  cursor: String!
  node: Article!
}

# ❌ Bad: 単純な配列
type Query {
  articles: [Article!]!
}
```

## 🔍 Query設計

### 単数・複数の使い分け
```graphql
# ✅ Good: ユースケースに応じた分離
type Query {
  user(id: ID!): User
  users(first: Int!, after: String): UserConnection!
  currentUser: User
}

# ❌ Bad: 複数形のみで単数も扱う
type Query {
  users(id: ID, first: Int): [User!]!
}
```

### フィルタリング戦略
```graphql
# ✅ Good: 明確なフィルタ条件
input ArticleFilter {
  status: ArticleStatus
  authorId: ID
  publishedAfter: DateTime
}

type Query {
  articles(filter: ArticleFilter, first: Int!): ArticleConnection!
}
```

## ✏️ Mutation設計

### 入力の構造化
```graphql
# ✅ Good: 統一された入力構造
type Mutation {
  updateArticle(
    id: ID!
    input: UpdateArticleInput!
  ): UpdateArticlePayload!
}

# ❌ Bad: フラットなパラメータ
type Mutation {
  updateArticle(
    id: ID!
    title: String
    content: String
    status: ArticleStatus
  ): Article
}
```

### 粒度の適正化
```graphql
# ✅ Good: ユースケースごとのMutation
type Mutation {
  publishArticle(id: ID!): PublishArticlePayload!
  archiveArticle(id: ID!): ArchiveArticlePayload!
  submitForReview(id: ID!): SubmitForReviewPayload!
}

# ❌ Bad: 汎用的すぎるMutation
type Mutation {
  updateArticleStatus(id: ID!, status: ArticleStatus!): Article
}
```

## 🚫 アンチパターン

### 1. データベース構造の露出
```graphql
# ❌ Bad: ジャンクションテーブルの露出
type UserArticle {
  userId: ID!
  articleId: ID!
  createdAt: DateTime!
}

# ✅ Good: ドメインモデルとして表現
type User {
  articles: ArticleConnection!
}
```

### 2. Nullable リストの使用
```graphql
# ❌ Bad: 意味のないnull状態が存在
type User {
  articles: [Article] # null, [], [null] の3つの状態
}

# ✅ Good: 明確な状態管理
type User {
  articles: [Article!]! # 空配列か要素ありの2つの状態
}
```

### 3. JSON型の乱用
```graphql
# ❌ Bad: 型安全性の放棄
type Article {
  metadata: JSON
}

# ✅ Good: 構造化された型定義
type Article {
  metadata: ArticleMetadata!
}

type ArticleMetadata {
  views: Int!
  readingTime: Int!
  tags: [String!]!
}
```

## ⚡ パフォーマンス最適化

### N+1問題の防止
```javascript
// ✅ Good: DataLoaderを使用
const userLoader = new DataLoader(async (userIds) => {
  const users = await db.users.findByIds(userIds);
  return userIds.map(id => users.find(user => user.id === id));
});

// Resolverでの使用
const resolvers = {
  Article: {
    author: (article) => userLoader.load(article.authorId)
  }
};
```

### 部分フェッチの活用
```graphql
# クライアントは必要なフィールドのみ取得
query GetArticleList {
  articles(first: 10) {
    edges {
      node {
        id
        title
        publishedAt
        # contentは重いので取得しない
      }
    }
  }
}
```

## 🛡️ セキュリティ

### 深さ制限
```javascript
// ✅ Good: クエリの深さを制限
const depthLimit = require('graphql-depth-limit');

const server = new GraphQLServer({
  validationRules: [depthLimit(5)]
});
```

### コスト分析
```javascript
// ✅ Good: クエリコストの計算と制限
const costAnalysis = require('graphql-cost-analysis');

const server = new GraphQLServer({
  validationRules: [
    costAnalysis({
      maximumCost: 1000,
      defaultCost: 1,
      scalarCost: 1,
      objectCost: 2,
      listFactor: 10
    })
  ]
});
```

## 📝 命名規則

### フィールド命名
- Query: 名詞または動詞なし（`user`, `articles`）
- Mutation: 動詞 + 対象（`registerUser`, `publishArticle`）
- Boolean: is/has プレフィックス（`isPublished`, `hasAccess`）

### 型命名
- Type: PascalCase（`User`, `Article`）
- Input: サフィックス `Input`（`RegisterUserInput`）
- Payload: サフィックス `Payload`（`RegisterUserPayload`）
- Interface: 役割や能力を表す名詞（`Node`, `Timestamped`）
- Union: 結果を表す名詞（`SearchResult`, `RegisterUserResult`）

## 🧪 テスト戦略

### スキーマ検証
```javascript
// ✅ Good: スキーマの妥当性を自動検証
const { validateSchema } = require('graphql');

test('schema is valid', () => {
  const errors = validateSchema(schema);
  expect(errors).toHaveLength(0);
});
```

### リゾルバテスト
```javascript
// ✅ Good: 独立したリゾルバテスト
describe('User.articles resolver', () => {
  it('returns paginated articles', async () => {
    const result = await resolvers.User.articles(
      { id: '1' },
      { first: 10 },
      context
    );
    expect(result).toMatchObject({
      edges: expect.any(Array),
      pageInfo: expect.any(Object)
    });
  });
});
```

## 📚 参考資料

- [GraphQL スキーマ設計の落とし穴と解決策](https://zenn.dev/cureapp/articles/2c670b5b564f86)
- [初心者向け GraphQL 実装ガイド](https://qiita.com/r-oku/items/7c40e21a9318615d0e19)
- [Shopify の GraphQL API 設計](https://dtnavi.tcdigital.jp/shopify/graphql-api-design/)
- [GraphQL 設計アンチパターン](https://qiita.com/Paul_Dirac/items/c93f2e98a0459044da5a)
- [GraphQL API 設計のベストプラクティス](https://zenn.dev/trusthub/articles/91eb8955298026)

## 🔄 継続的改善

このスキルは、チームの経験とプロジェクトの成長に応じて継続的に更新される必要があります。定期的にレビューを行い、新しいベストプラクティスを取り入れてください。
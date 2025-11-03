# GraphQL コーディング規約

このドキュメントは、GraphQL実装における標準的なコーディング規約とベストプラクティスを定義します。
参照サイトの内容を基に、実践的で保守性の高いGraphQL APIを構築するためのガイドラインです。

## 📚 目次

1. [基本原則](#基本原則)
2. [スキーマ設計規約](#スキーマ設計規約)
3. [命名規則](#命名規則)
4. [型定義規約](#型定義規約)
5. [Query設計](#query設計)
6. [Mutation設計](#mutation設計)
7. [エラーハンドリング](#エラーハンドリング)
8. [パフォーマンス規約](#パフォーマンス規約)
9. [セキュリティ規約](#セキュリティ規約)
10. [アンチパターン](#アンチパターン)

## 基本原則

### 1. スキーマファースト開発
```graphql
# ✅ 推奨: スキーマ定義を先に作成
type User {
  id: ID!
  email: String!
  profile: UserProfile!
}

# 実装はスキーマの仕様に従う
```

### 2. ドメイン駆動設計
- データベース構造に引きずられない
- ビジネスロジックを反映した設計
- クライアントのユースケースを中心に考える

### 3. 型安全性の最大化
- Nullable型の使用を最小限に
- 明確な型定義による実行時エラーの防止

## スキーマ設計規約

### 基本構造

#### ✅ 推奨される構造
```graphql
schema {
  query: Query
  mutation: Mutation
  subscription: Subscription
}

type Query {
  # 単数取得
  user(id: ID!): User

  # 複数取得（Connection パターン）
  users(
    first: Int
    after: String
    filter: UserFilter
  ): UserConnection!

  # 現在のユーザー
  currentUser: User
}

type Mutation {
  # ドメイン固有の動詞を使用
  registerUser(input: RegisterUserInput!): RegisterUserPayload!
  publishArticle(input: PublishArticleInput!): PublishArticlePayload!
}
```

#### ❌ 避けるべき構造
```graphql
type Query {
  # 複数形で単数も扱う（曖昧）
  users(id: ID): [User]
}

type Mutation {
  # CRUD操作的な命名
  createUser(input: CreateUserInput): User
  updateUser(input: UpdateUserInput): User
}
```

## 命名規則

### フィールド命名規則

| 種類 | 規則 | 例 |
|------|------|-----|
| **Query** | 名詞または動詞なし | `user`, `articles`, `currentUser` |
| **Mutation** | 動詞 + 対象 | `registerUser`, `publishArticle`, `submitForReview` |
| **Boolean** | is/has/can プレフィックス | `isPublished`, `hasAccess`, `canEdit` |
| **リスト** | 複数形 | `users`, `articles`, `comments` |

### 型命名規則

| 種類 | 規則 | 例 |
|------|------|-----|
| **Type** | PascalCase | `User`, `Article`, `Comment` |
| **Input** | サフィックス `Input` | `RegisterUserInput`, `UpdateArticleInput` |
| **Payload** | サフィックス `Payload` | `RegisterUserPayload`, `PublishArticlePayload` |
| **Interface** | 役割/能力を表す名詞 | `Node`, `Timestamped`, `Publishable` |
| **Union** | 結果を表す名詞 | `SearchResult`, `RegisterUserResult` |
| **Enum** | SCREAMING_SNAKE_CASE | `USER_ROLE`, `ARTICLE_STATUS` |
| **Connection** | サフィックス `Connection` | `UserConnection`, `ArticleConnection` |
| **Edge** | サフィックス `Edge` | `UserEdge`, `ArticleEdge` |

## 型定義規約

### Nullable の使用規則

#### ✅ 推奨: 必要最小限のNullable
```graphql
type User {
  id: ID!
  email: String!
  profile: UserProfile!
  # オプショナルなフィールドのみNullable
  bio: String
}

type Query {
  # リストは常にnon-null
  users: [User!]!
}
```

#### ❌ 避けるべき: 過度なNullable
```graphql
type User {
  id: ID
  email: String
  profile: UserProfile
  articles: [Article] # null, [], [null] の3つの状態
}
```

### カスタムスカラー型

#### ✅ 推奨: ドメイン固有の型定義
```graphql
scalar DateTime
scalar Email
scalar URL
scalar Money

type User {
  email: Email!
  website: URL
  createdAt: DateTime!
}
```

#### ❌ 避けるべき: JSON型の乱用
```graphql
scalar JSON

type Article {
  metadata: JSON # 型安全性の放棄
}
```

## Query設計

### ページネーション（Connection パターン）

#### ✅ 推奨: Relay Specification準拠
```graphql
type UserConnection {
  edges: [UserEdge!]!
  pageInfo: PageInfo!
  totalCount: Int!
}

type UserEdge {
  cursor: String!
  node: User!
}

type PageInfo {
  hasNextPage: Boolean!
  hasPreviousPage: Boolean!
  startCursor: String
  endCursor: String
}

type Query {
  users(
    first: Int
    after: String
    last: Int
    before: String
    filter: UserFilter
  ): UserConnection!
}
```

### フィルタリング

#### ✅ 推奨: 構造化されたフィルタ
```graphql
input UserFilter {
  role: UserRole
  isActive: Boolean
  createdAfter: DateTime
  searchTerm: String
}

type Query {
  users(filter: UserFilter): UserConnection!
}
```

## Mutation設計

### 入力構造

#### ✅ 推奨: 統一された入力構造
```graphql
type Mutation {
  updateArticle(
    id: ID!  # 対象IDは外側
    input: UpdateArticleInput!  # 更新内容はinput内
  ): UpdateArticlePayload!
}

input UpdateArticleInput {
  title: String
  content: String
  tags: [String!]
}
```

### Payload パターン

#### ✅ 推奨: 拡張可能なPayload
```graphql
type RegisterUserPayload {
  user: User
  token: String
  userErrors: [UserError!]!
}

type UserError {
  field: String
  message: String!
}
```

### Mutation の粒度

#### ✅ 推奨: ユースケース別のMutation
```graphql
type Mutation {
  # 明確な目的を持つMutation
  publishArticle(id: ID!): PublishArticlePayload!
  unpublishArticle(id: ID!): UnpublishArticlePayload!
  submitArticleForReview(id: ID!): SubmitArticleForReviewPayload!
  approveArticle(id: ID!, feedback: String): ApproveArticlePayload!
}
```

#### ❌ 避けるべき: 汎用的すぎるMutation
```graphql
type Mutation {
  # 複数の責任を持つMutation
  updateArticleStatus(
    id: ID!
    status: ArticleStatus!
    feedback: String
  ): Article
}
```

## エラーハンドリング

### Union Types によるエラー表現

#### ✅ 推奨: 型安全なエラーハンドリング
```graphql
union RegisterUserResult =
  | RegisterUserSuccess
  | EmailAlreadyExists
  | InvalidInput
  | RateLimitExceeded

type RegisterUserSuccess {
  user: User!
  token: String!
}

type EmailAlreadyExists implements Error {
  message: String!
  email: String!
  suggestedAction: String!
}

interface Error {
  message: String!
}

type Mutation {
  registerUser(input: RegisterUserInput!): RegisterUserResult!
}
```

### エラーの分離

#### ✅ 推奨: レベル別エラー処理
```graphql
# クエリレベルのエラー（システムエラー）
{
  "errors": [{
    "message": "Internal server error",
    "extensions": {
      "code": "INTERNAL_ERROR"
    }
  }]
}

# ロジックレベルのエラー（ビジネスエラー）
type ArticlePayload {
  article: Article
  userErrors: [UserError!]!
}
```

## パフォーマンス規約

### N+1問題の防止

#### ✅ 推奨: DataLoader の使用
```javascript
// DataLoader でバッチ処理
const userLoader = new DataLoader(async (userIds) => {
  const users = await db.users.findByIds(userIds);
  return userIds.map(id => users.find(u => u.id === id));
});

const resolvers = {
  Article: {
    author: (article) => userLoader.load(article.authorId)
  }
};
```

### クエリの深さ制限

#### ✅ 推奨: 深さとコストの制限
```javascript
const depthLimit = require('graphql-depth-limit');
const costAnalysis = require('graphql-cost-analysis');

const server = new GraphQLServer({
  validationRules: [
    depthLimit(5),
    costAnalysis({
      maximumCost: 1000,
      defaultCost: 1,
      objectCost: 2,
      listFactor: 10
    })
  ]
});
```

## セキュリティ規約

### 認証・認可

#### ✅ 推奨: コンテキストベースの認証
```javascript
const resolvers = {
  Query: {
    currentUser: (_, __, { user }) => {
      if (!user) throw new AuthenticationError('Not authenticated');
      return user;
    }
  },
  Mutation: {
    publishArticle: (_, { input }, { user }) => {
      if (!user.canPublish) {
        throw new ForbiddenError('Not authorized');
      }
      // 処理を続行
    }
  }
};
```

### レート制限

#### ✅ 推奨: クエリ複雑度による制限
```graphql
directive @rateLimit(
  max: Int!
  window: String!
) on FIELD_DEFINITION

type Query {
  # 1分間に10回まで
  expensiveQuery: Result @rateLimit(max: 10, window: "1m")
}
```

## アンチパターン

### ❌ 避けるべきパターン一覧

#### 1. データベース構造の露出
```graphql
# ❌ Bad: ジャンクションテーブルの露出
type UserArticle {
  userId: ID!
  articleId: ID!
}

# ✅ Good: ドメインモデルとして表現
type User {
  articles: ArticleConnection!
}
```

#### 2. カラムからフィールドへの直接マッピング
```graphql
# ❌ Bad: DB カラム名をそのまま使用
type User {
  usr_id: ID!
  usr_email: String!
  created_timestamp: Int!
}

# ✅ Good: ビジネス用語を使用
type User {
  id: ID!
  email: String!
  createdAt: DateTime!
}
```

#### 3. 過度な汎用性
```graphql
# ❌ Bad: あらゆるケースに対応しようとする
type Mutation {
  updateEntity(
    type: EntityType!
    id: ID!
    data: JSON!
  ): JSON
}

# ✅ Good: 具体的なユースケース
type Mutation {
  updateUserProfile(
    userId: ID!
    input: UpdateProfileInput!
  ): UpdateProfilePayload!
}
```

#### 4. 中途半端なエラーハンドリング導入
```graphql
# ❌ Bad: 一部のMutationのみエラーハンドリング
type Mutation {
  registerUser: RegisterUserPayload!  # Payloadあり
  updateUser: User  # Payloadなし（一貫性なし）
}

# ✅ Good: 全てのMutationで統一
type Mutation {
  registerUser: RegisterUserPayload!
  updateUser: UpdateUserPayload!
}
```

## 実装チェックリスト

### スキーマ設計時
- [ ] スキーマファーストで設計しているか
- [ ] ドメイン用語を使用しているか
- [ ] Nullable の使用は最小限か
- [ ] Connection パターンを使用しているか
- [ ] Payload パターンを使用しているか

### Mutation 実装時
- [ ] ユースケース別に分割されているか
- [ ] Union Types でエラーハンドリングしているか
- [ ] 入力は Input 型でまとめているか
- [ ] 返り値は Payload 型か

### パフォーマンス
- [ ] N+1 問題の対策はあるか
- [ ] クエリ深度の制限はあるか
- [ ] ページネーションは実装されているか

### セキュリティ
- [ ] 認証・認可は適切か
- [ ] レート制限は設定されているか
- [ ] センシティブ情報の露出はないか

## 参考文献

本コーディング規約は、以下の資料を参考に作成されました：

1. [GraphQL スキーマ共通のエラーハンドリングを定めよう](https://zenn.dev/cureapp/articles/2c670b5b564f86)
2. [GraphQL APIを初めて作ってみての知見](https://qiita.com/r-oku/items/7c40e21a9318615d0e19)
3. [Shopify GraphQL API 設計 スキーマデザインのベストプラクティス](https://dtnavi.tcdigital.jp/shopify/graphql-api-design/)
4. [もうGraphQL 設計で悩まない！実例から学ぶ５つのアンチパターン](https://qiita.com/Paul_Dirac/items/c93f2e98a0459044da5a)
5. [「REST的発想を捨てよう」から始めるGraphQL API設計](https://zenn.dev/trusthub/articles/91eb8955298026)

## 更新履歴

- 2024.11.03: 初版作成 - 参照サイトを基にベストプラクティスを統合
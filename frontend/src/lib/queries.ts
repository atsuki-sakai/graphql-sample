import { gql } from '@apollo/client';

// =====================================
// Queries
// =====================================

export const GET_TODOS = gql`
  query GetTodos(
    $first: Int
    $after: String
    $filter: TodoFilter
    $sort: TodoSort
  ) {
    todos(
      first: $first
      after: $after
      filter: $filter
      sort: $sort
    ) {
      edges {
        cursor
        node {
          id
          title
          completed
          createdAt
          updatedAt
          estimatedMinutes
          actualMinutes
        }
      }
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
      totalCount
    }
  }
`;

export const GET_TODO = gql`
  query GetTodo($id: ID!) {
    todo(id: $id) {
      id
      title
      completed
      createdAt
      updatedAt
      estimatedMinutes
      actualMinutes
    }
  }
`;

export const GET_TODO_STATISTICS = gql`
  query GetTodoStatistics {
    todoStatistics {
      totalCount
      completedCount
      incompleteCount
      completionRate
      totalEstimatedMinutes
      totalActualMinutes
    }
  }
`;

// =====================================
// Mutations
// =====================================

export const CREATE_TODO = gql`
  mutation CreateTodo($input: CreateTodoInput!) {
    createTodo(input: $input) {
      todo {
        id
        title
        completed
        createdAt
        updatedAt
        estimatedMinutes
        actualMinutes
      }
      userErrors {
        message
        field
        code
      }
    }
  }
`;

export const UPDATE_TODO = gql`
  mutation UpdateTodo($input: UpdateTodoInput!) {
    updateTodo(input: $input) {
      todo {
        id
        title
        completed
        createdAt
        updatedAt
        estimatedMinutes
        actualMinutes
      }
      userErrors {
        message
        field
        code
      }
    }
  }
`;

export const COMPLETE_TODO = gql`
  mutation CompleteTodo($id: ID!) {
    completeTodo(id: $id) {
      todo {
        id
        title
        completed
        createdAt
        updatedAt
        estimatedMinutes
        actualMinutes
      }
      userErrors {
        message
        field
        code
      }
    }
  }
`;

export const UNCOMPLETE_TODO = gql`
  mutation UncompleteTodo($id: ID!) {
    uncompleteTodo(id: $id) {
      todo {
        id
        title
        completed
        createdAt
        updatedAt
        estimatedMinutes
        actualMinutes
      }
      userErrors {
        message
        field
        code
      }
    }
  }
`;

export const DELETE_TODO = gql`
  mutation DeleteTodo($id: ID!) {
    deleteTodo(id: $id) {
      deletedTodoId
      userErrors {
        message
        field
        code
      }
    }
  }
`;

export const DELETE_TODOS = gql`
  mutation DeleteTodos($ids: [ID!]!) {
    deleteTodos(ids: $ids) {
      deletedTodoIds
      userErrors {
        message
        field
        code
      }
    }
  }
`;

// =====================================
// Fragments (再利用可能な部分)
// =====================================

export const TODO_FRAGMENT = gql`
  fragment TodoFields on Todo {
    id
    title
    completed
    createdAt
    updatedAt
    estimatedMinutes
    actualMinutes
  }
`;

export const USER_ERROR_FRAGMENT = gql`
  fragment UserErrorFields on UserError {
    message
    field
    code
  }
`;
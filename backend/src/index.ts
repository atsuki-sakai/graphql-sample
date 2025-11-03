import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { typeDefs } from './schema.js';
import { resolvers } from './resolvers.js';

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

const startServer = async () => {
  const port = parseInt(process.env.PORT || '4000', 10);

  const { url } = await startStandaloneServer(server, {
    listen: { port },
  });

  console.log(`🚀 Server ready at: ${url}`);
  console.log(`📝 GraphQL endpoint: ${url}graphql`);
};

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});

import type { Metadata } from 'next';
import './globals.css';
import ApolloProvider from '@/components/ApolloProvider';

export const metadata: Metadata = {
  title: 'GraphQL Todo App',
  description: 'A simple todo app built with Next.js 15 and Apollo GraphQL',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="bg-gray-50">
        <ApolloProvider>{children}</ApolloProvider>
      </body>
    </html>
  );
}

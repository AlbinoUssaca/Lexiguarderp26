import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;
        if (
          pathname.startsWith('/dashboard') ||
          pathname.startsWith('/empresas') ||
          pathname.startsWith('/contas') ||
          pathname.startsWith('/lancamentos') ||
          pathname.startsWith('/relatorios') ||
          pathname.startsWith('/fiscal') ||
          pathname.startsWith('/bancario') ||
          pathname.startsWith('/pessoal') ||
          pathname.startsWith('/orcamento') ||
          pathname.startsWith('/ia') ||
          pathname.startsWith('/definicoes')
        ) {
          return !!token;
        }
        return true;
      },
    },
  }
);

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/empresas/:path*',
    '/contas/:path*',
    '/lancamentos/:path*',
    '/relatorios/:path*',
    '/fiscal/:path*',
    '/bancario/:path*',
    '/pessoal/:path*',
    '/orcamento/:path*',
    '/ia/:path*',
    '/definicoes/:path*',
  ],
};

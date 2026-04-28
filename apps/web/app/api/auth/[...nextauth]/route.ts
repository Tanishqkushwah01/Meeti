// app/api/auth/[...nextauth]/route.ts
// NextAuth.js API route handler for App Router

import { handlers } from '@/lib/auth';

export const { GET, POST } = handlers;

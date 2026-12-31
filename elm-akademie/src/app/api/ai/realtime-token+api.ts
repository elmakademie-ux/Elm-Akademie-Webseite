import { handleRealtimeToken } from '@/server/ai/handlers';

export const POST = (request: Request) => handleRealtimeToken(request);
export const GET = (request: Request) => handleRealtimeToken(request);

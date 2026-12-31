import { handleChat } from '@/server/ai/handlers';

export const POST = (request: Request) => handleChat(request);
export const GET = (request: Request) => handleChat(request);

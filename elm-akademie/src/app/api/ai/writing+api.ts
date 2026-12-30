import { handleWriting } from '@/server/ai/handlers';

export const POST = (request: Request) => handleWriting(request);
export const GET = (request: Request) => handleWriting(request);

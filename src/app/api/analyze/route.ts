import { metered } from "@/lib/metered";
import { analyzeConversation } from "@/lib/analyze";
export const maxDuration = 180;
export const POST = (req: Request) => metered(req, (ctx, body) => analyzeConversation(ctx, String(body.id)));

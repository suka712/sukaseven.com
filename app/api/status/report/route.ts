import { statusDeps } from "@/lib/status/config";
import { handleReport } from "@/lib/status/handlers";

export const POST = (req: Request) => handleReport(req, statusDeps());

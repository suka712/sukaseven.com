import { statusDeps } from "@/lib/status/config";
import { handleStatus } from "@/lib/status/handlers";

export const dynamic = "force-dynamic";

export const GET = () => handleStatus(statusDeps());

import type { HttpApi } from "./client/HttpApi";
import { MainDashboard } from "./mainDashboard";

export async function wire(document: Document, api: HttpApi): Promise<void> {
	const mainDashboard: MainDashboard = new MainDashboard(document, api);
	await mainDashboard.start();
}
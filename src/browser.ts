import { wire } from "./app";
import { HttpApi } from "./client/HttpApi";

wire(document, new HttpApi((url: string, init?: RequestInit): Promise<Response> => fetch(url, init))).catch(
	(error: unknown): void => {
		document.body.textContent = "The dashboard could not start: " + String(error);
	},
);
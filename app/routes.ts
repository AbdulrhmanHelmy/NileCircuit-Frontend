import { index, route } from "@react-router/dev/routes";
export default [index("routes/start.ts"), route(":locale", "routes/store.tsx")];

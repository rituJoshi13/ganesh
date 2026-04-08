export { default } from "next-auth/middleware";

export const config = {
  matcher: ["/((?!register|login|api|_next/static|_next/image|favicon.ico).*)"],
};

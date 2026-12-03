import handler from "vinext/server/fetch-handler";

export default {
  fetch(request: Request, env: object, context: object) {
    if (new URL(request.url).pathname.startsWith("/lineup-data/")) {
      return new Response("Not found", { status: 404 });
    }
    return handler.fetch(request, env, context);
  },
};

/* Large admin uploads (manga chapters, big images) exceed Vercel's ~4.5 MB request-body cap when sent
   through the /api proxy. Bodies above the threshold go straight to the API origin instead
   (CORS on the API already allows this site; the staff Bearer token is sent as usual).
   If the direct request cannot be made (network/CORS), it falls back to the normal proxy path.
   __PDI_BACKEND_ORIGIN__ is filled in by server.js. */
(function () {
  "use strict";
  var ORIGIN = "__PDI_BACKEND_ORIGIN__";
  if (!ORIGIN || ORIGIN.indexOf("__PDI") === 0 || typeof window.fetch !== "function") return;
  var THRESHOLD = 3500000;
  var ROUTES = /^\/api\/admin\/(manga(\/\d+(\/chapters)?)?|episodes(\/\d+)?|anime(\/\d+)?|studios(\/\d+)?|branding)$/;
  var nativeFetch = window.fetch;
  window.fetch = function (input, init) {
    try {
      var url = typeof input === "string" ? input : input && input.url;
      var method = String((init && init.method) || (input && input.method) || "GET").toUpperCase();
      var body = init && init.body;
      if (
        typeof url === "string" && url.charAt(0) === "/" &&
        (method === "POST" || method === "PUT" || method === "PATCH") &&
        typeof body === "string" && body.length > THRESHOLD &&
        ROUTES.test(url.split("?")[0])
      ) {
        var self = this, args = arguments;
        return nativeFetch.call(self, ORIGIN + url, init).catch(function () {
          return nativeFetch.apply(self, args);
        });
      }
    } catch (e) { /* fall through to the normal request */ }
    return nativeFetch.apply(this, arguments);
  };
})();

const { URL } = require("url");
const handlers = require("./handlers");
const { sendJson, sendError } = require("./utils");

const RESOURCE_PATH = "/api/tasks";
const infoRoutes = new Map([["GET", handlers.getInfo]]);
const collectionRoutes = new Map([
    ["GET", handlers.getAll],
    ["POST", handlers.create]
]);
const recordRoutes = new Map([
    ["GET", handlers.getById],
    ["PUT", handlers.replace],
    ["PATCH", handlers.update],
    ["DELETE", handlers.remove]
]);

function extractId(pathname) {
    if (!pathname.startsWith(`${RESOURCE_PATH}/`)) {
        return null;
    }
    const id = pathname.slice(RESOURCE_PATH.length + 1);
    return id && !id.includes("/") ? id : null;
}

function route(req, res) {
    const { pathname, searchParams } = new URL(req.url, "http://localhost");
    const id = extractId(pathname);

    let routes;
    if (pathname === "/") {
        routes = infoRoutes;
    } else if (pathname === RESOURCE_PATH) {
        routes = collectionRoutes;
    } else if (id !== null) {
        routes = recordRoutes;
    } else {
        return sendError(res, 404, "Route not found");
    }

    const handler = routes.get(req.method);
    if (!handler) {
        return sendJson(res, 405, { error: { status: 405, message: "Method not allowed" } }, {
            Allow: [...routes.keys()].join(", ")
        });
    }

    return handler(req, res, { id, searchParams });
}

module.exports = { route };

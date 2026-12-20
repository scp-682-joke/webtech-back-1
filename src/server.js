const http = require("http");
const { route } = require("./router");
const { sendJson } = require("./utils");

const PORT = process.env.PORT || 3000;

function logRequest(req, res) {
    const startedAt = Date.now();
    res.on("finish", () => {
        const path = req.url.split("?")[0];
        const duration = Date.now() - startedAt;
        console.log(`[${new Date().toISOString()}] ${req.method} ${path} ${res.statusCode} - ${duration}ms`);
    });
}

const server = http.createServer(async (req, res) => {
    logRequest(req, res);

    try {
        await route(req, res);
    } catch (error) {
        console.error(error);
        sendJson(res, 500, { error: { status: 500, message: "Internal server error" } });
    }
});

server.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
});

function sendJson(res, status, data, headers = {}) {
    const body = status === 204 ? undefined : JSON.stringify(data);
    res.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8",
        ...headers
    });
    res.end(body);
}

function sendError(res, status, message, details) {
    const error = { status, message };
    if (details !== undefined) {
        error.details = details;
    }
    sendJson(res, status, { error });
}

async function parseBody(req) {
    req.setEncoding("utf8");
    let body = "";
    for await (const chunk of req) {
        body += chunk;
    }

    let data;
    try {
        data = JSON.parse(body);
    } catch (error) {
        if (!(error instanceof SyntaxError)) {
            throw error;
        }
        error.code = "INVALID_JSON_BODY";
        throw error;
    }

    if (data === null || typeof data !== "object" || Array.isArray(data)) {
        const error = new Error("Request body must be a JSON object");
        error.code = "INVALID_JSON_BODY";
        throw error;
    }
    return data;
}

module.exports = { sendJson, sendError, parseBody };

const { randomUUID } = require("crypto");
const { accessTasks, writeAll } = require("./storage");
const { parseBody, sendError, sendJson } = require("./utils");
const { validateTask } = require("./validate");

async function readTask(req, res, partial = false) {
    let body;
    try {
        body = await parseBody(req);
    } catch (error) {
        if (error.code !== "INVALID_JSON_BODY") {
            throw error;
        }
        sendError(res, 400, "Request body must be a valid JSON object");
        return null;
    }

    const { fields, details } = validateTask(body, partial);
    if (details.length) {
        sendError(res, 400, "Validation failed", details);
        return null;
    }
    return fields;
}

function getInfo(req, res) {
    sendJson(res, 200, {
        fullName: "Zhibek Slambek",
        group: "SE-2530",
        variant: 0,
        resource: "tasks",
        endpoints: [
            "GET /",
            "GET /api/tasks",
            "GET /api/tasks/:id",
            "POST /api/tasks",
            "PUT /api/tasks/:id",
            "PATCH /api/tasks/:id",
            "DELETE /api/tasks/:id"
        ]
    });
}

async function getAll(req, res, { searchParams }) {
    const tasks = await accessTasks((records) => records);
    const status = searchParams.get("status");
    const data = status === null
        ? tasks
        : tasks.filter((task) => task.status.toLowerCase() === status.toLowerCase());
    sendJson(res, 200, { count: data.length, data });
}

async function getById(req, res, { id }) {
    const task = await accessTasks((tasks) => tasks.find((record) => record.id === id));
    if (!task) {
        return sendError(res, 404, "Record not found");
    }
    sendJson(res, 200, { data: task });
}

async function create(req, res) {
    const fields = await readTask(req, res);
    if (fields === null) {
        return;
    }

    const now = new Date().toISOString();
    const task = { id: randomUUID(), ...fields, createdAt: now, updatedAt: now };
    await accessTasks(async (tasks) => {
        tasks.push(task);
        await writeAll(tasks);
    });
    sendJson(res, 201, { data: task }, { Location: `/api/tasks/${task.id}` });
}

async function saveChanges(req, res, id, partial) {
    const exists = await accessTasks((tasks) => tasks.some((task) => task.id === id));
    if (!exists) {
        return sendError(res, 404, "Record not found");
    }

    const fields = await readTask(req, res, partial);
    if (fields === null) {
        return;
    }

    const task = await accessTasks(async (tasks) => {
        const index = tasks.findIndex((record) => record.id === id);
        if (index === -1) {
            return null;
        }

        const current = tasks[index];
        const changes = partial ? { ...current, ...fields } : fields;
        const saved = { ...changes, id, createdAt: current.createdAt, updatedAt: new Date().toISOString() };
        tasks[index] = saved;
        await writeAll(tasks);
        return saved;
    });
    if (!task) {
        return sendError(res, 404, "Record not found");
    }
    sendJson(res, 200, { data: task });
}

function replace(req, res, { id }) {
    return saveChanges(req, res, id, false);
}

function update(req, res, { id }) {
    return saveChanges(req, res, id, true);
}

async function remove(req, res, { id }) {
    const removed = await accessTasks(async (tasks) => {
        const index = tasks.findIndex((task) => task.id === id);
        if (index === -1) {
            return false;
        }
        tasks.splice(index, 1);
        await writeAll(tasks);
        return true;
    });
    if (!removed) {
        return sendError(res, 404, "Record not found");
    }
    sendJson(res, 204);
}

module.exports = { getInfo, getAll, getById, create, replace, update, remove };

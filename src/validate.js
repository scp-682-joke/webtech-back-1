const STATUSES = ["todo", "in-progress", "done"];
const TASK_FIELDS = ["title", "description", "status", "dueDate"];

function isDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validateTask(body, partial = false) {
    const fields = {};
    for (const field of TASK_FIELDS) {
        if (Object.hasOwn(body, field)) {
            fields[field] = body[field];
        }
    }

    const details = [];

    if (Object.hasOwn(fields, "title")) {
        if (typeof fields.title !== "string" || !fields.title.trim() || fields.title.length > 100) {
            details.push("title must be a string of 1 to 100 characters");
        }
    } else if (!partial) {
        details.push("title is required");
    }

    if (Object.hasOwn(fields, "status")) {
        if (!STATUSES.includes(fields.status)) {
            details.push("status must be one of: todo, in-progress, done");
        }
    } else if (!partial) {
        details.push("status is required");
    }

    if (Object.hasOwn(fields, "description") && typeof fields.description !== "string") {
        details.push("description must be a string");
    }
    if (Object.hasOwn(fields, "dueDate") && !isDate(fields.dueDate)) {
        details.push("dueDate must be a valid date in YYYY-MM-DD format");
    }
    return { fields, details };
}

module.exports = { validateTask };

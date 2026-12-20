const { mkdir, readFile, rename, writeFile } = require("fs/promises");
const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "data");
const DATA_FILE = path.join(DATA_DIR, "tasks.json");

async function readAll() {
    try {
        const tasks = JSON.parse(await readFile(DATA_FILE, "utf8"));
        if (!Array.isArray(tasks)) {
            throw new Error("Task data must be an array");
        }
        return tasks;
    } catch (error) {
        if (error.code !== "ENOENT") {
            throw error;
        }
        await mkdir(DATA_DIR, { recursive: true });
        await writeAll([]);
        return [];
    }
}

async function writeAll(tasks) {
    const tempFile = `${DATA_FILE}.tmp`;
    await writeFile(tempFile, `${JSON.stringify(tasks, null, 2)}\n`);
    await rename(tempFile, DATA_FILE);
}

// Keep each read and any resulting write together across simultaneous requests.
let pendingAccess = Promise.resolve();
function accessTasks(action) {
    const access = pendingAccess.then(async () => action(await readAll()));
    pendingAccess = access.catch(() => {});
    return access;
}

module.exports = { readAll, writeAll, accessTasks };

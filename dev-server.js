const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { URL } = require("node:url");
const chatHandler = require("./api/chat.js");

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;
const MAX_BODY_BYTES = 32 * 1024;
const contentTypes = {
    ".avif": "image/avif",
    ".css": "text/css; charset=utf-8",
    ".glb": "model/gltf-binary",
    ".html": "text/html; charset=utf-8",
    ".jpeg": "image/jpeg",
    ".jpg": "image/jpeg",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".mp3": "audio/mpeg",
    ".png": "image/png",
    ".svg": "image/svg+xml",
    ".webp": "image/webp"
};

function loadLocalEnvironment() {

    const envPath = path.join(ROOT, ".env.local");

    if (!fs.existsSync(envPath))
        return false;

    const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);

    for (const line of lines) {
        const trimmed = line.trim();

        if (!trimmed || trimmed.startsWith("#"))
            continue;

        const separator = trimmed.indexOf("=");

        if (separator < 1)
            continue;

        const name = trimmed.slice(0, separator).trim();
        let value = trimmed.slice(separator + 1).trim();

        if (
            (value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"))
        )
            value = value.slice(1, -1);

        if (!process.env[name])
            process.env[name] = value;
    }

    return true;

}

function sendJson(res, status, body) {
    res.writeHead(status, {
        "Cache-Control": "no-store",
        "Content-Type": "application/json; charset=utf-8"
    });
    res.end(JSON.stringify(body));
}

function createApiResponse(res) {

    let statusCode = 200;

    return {
        setHeader(name, value) {
            res.setHeader(name, value);
            return this;
        },
        status(code) {
            statusCode = code;
            return this;
        },
        end(body) {
            res.statusCode = statusCode;
            res.end(body);
        }
    };

}

function handleChat(req, res) {

    let body = "";
    let tooLarge = false;

    req.on("data", chunk => {
        body += chunk;

        if (Buffer.byteLength(body) > MAX_BODY_BYTES) {
            tooLarge = true;
            sendJson(res, 413, { error: "The chat request is too large." });
            req.destroy();
        }
    });

    req.on("end", async () => {

        if (tooLarge)
            return;

        if (req.method === "POST") {
            try {
                req.body = JSON.parse(body);
            } catch {
                return sendJson(res, 400, {
                    error: "Request body must be valid JSON."
                });
            }
        }

        try {
            await chatHandler(req, createApiResponse(res));
        } catch (error) {
            console.error("Local chat API failed:", error);

            if (!res.headersSent)
                sendJson(res, 500, {
                    error: "The local chat server encountered an error."
                });
        }

    });

}

function handleStatic(req, res, pathname) {

    if (req.method !== "GET" && req.method !== "HEAD") {
        res.writeHead(405, { Allow: "GET, HEAD" });
        res.end("Method not allowed");
        return;
    }

    let decodedPath;

    try {
        decodedPath = decodeURIComponent(pathname);
    } catch {
        res.writeHead(400);
        res.end("Invalid URL path");
        return;
    }

    if (decodedPath.split(/[\\/]/).some(part => part.startsWith("."))) {
        res.writeHead(404);
        res.end("Not found");
        return;
    }

    const filePath = path.resolve(ROOT, `.${decodedPath}`);

    if (
        filePath !== ROOT &&
        !filePath.startsWith(`${ROOT}${path.sep}`)
    ) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
    }

    fs.stat(filePath, (statError, stats) => {

        if (statError) {
            res.writeHead(404);
            res.end("Not found");
            return;
        }

        const resolvedPath = stats.isDirectory()
            ? path.join(filePath, "index.html")
            : filePath;

        fs.stat(resolvedPath, (fileError, fileStats) => {

            if (fileError || !fileStats.isFile()) {
                res.writeHead(404);
                res.end("Not found");
                return;
            }

            const type =
                contentTypes[path.extname(resolvedPath).toLowerCase()];

            if (!type) {
                res.writeHead(404);
                res.end("Not found");
                return;
            }

            res.writeHead(200, {
                "Cache-Control": "no-cache",
                "Content-Length": fileStats.size,
                "Content-Type": type,
                "X-Content-Type-Options": "nosniff"
            });

            if (req.method === "HEAD") {
                res.end();
                return;
            }

            const stream = fs.createReadStream(resolvedPath);
            stream.on("error", error => {
                console.error("Could not read local asset:", error);

                if (!res.headersSent)
                    res.writeHead(500);

                res.end("Could not read file");
            });
            stream.pipe(res);

        });

    });

}

const hasLocalEnvironment = loadLocalEnvironment();

if (!process.env.GEMINI_API_KEY) {
    console.warn(
        "GEMINI_API_KEY is not set. Add a newly generated key to .env.local to use chat."
    );
} else if (hasLocalEnvironment) {
    console.log("Loaded local environment variables from .env.local.");
}

const server = http.createServer((req, res) => {

    let requestUrl;

    try {
        requestUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    } catch {
        res.writeHead(400);
        res.end("Invalid request URL");
        return;
    }

    if (requestUrl.pathname === "/api/chat") {
        handleChat(req, res);
        return;
    }

    handleStatic(req, res, requestUrl.pathname);

});

server.listen(PORT, "127.0.0.1", () => {
    console.log(`Portfolio available at http://127.0.0.1:${PORT}`);
});

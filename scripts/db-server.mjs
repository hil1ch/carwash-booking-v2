import { randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { resolve } from "node:path";

const databasePath = resolve(process.cwd(), "db.json");
const port = Number(process.env.PORT ?? 3000);
const maxBodyBytes = 15 * 1024 * 1024;
let carwashCreateQueue = Promise.resolve();

const readDatabase = async () =>
  JSON.parse(await readFile(databasePath, "utf8"));

const normalizeIdentityPart = (value) =>
  String(value ?? "")
    .normalize("NFKC")
    .toLocaleLowerCase("ru-RU")
    .replace(/ё/g, "е")
    .replace(/[.,;:№#]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const distanceInMeters = (first, second) => {
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const latitudeDelta = radians(second.latitude - first.latitude);
  const longitudeDelta = radians(second.longitude - first.longitude);
  const firstLatitude = radians(first.latitude);
  const secondLatitude = radians(second.latitude);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(firstLatitude) *
      Math.cos(secondLatitude) *
      Math.sin(longitudeDelta / 2) ** 2;

  return 6_371_000 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
};

const isSameCarwash = (existing, incoming) => {
  if (
    String(existing.cityId) !== String(incoming.cityId) ||
    normalizeIdentityPart(existing.name) !== normalizeIdentityPart(incoming.name)
  ) {
    return false;
  }

  const existingAddress = normalizeIdentityPart(existing.location?.address);
  const incomingAddress = normalizeIdentityPart(incoming.location?.address);
  if (existingAddress && existingAddress === incomingAddress) return true;

  const first = existing.location;
  const second = incoming.location;
  if (
    !first ||
    !second ||
    !Number.isFinite(first.latitude) ||
    !Number.isFinite(first.longitude) ||
    !Number.isFinite(second.latitude) ||
    !Number.isFinite(second.longitude)
  ) {
    return false;
  }

  return distanceInMeters(first, second) <= 30;
};

const persistNewCarwash = (payload) => {
  const operation = carwashCreateQueue.then(async () => {
    const database = await readDatabase();
    const duplicate = (database.carwashes ?? []).find((item) =>
      isSameCarwash(item, payload),
    );

    if (duplicate) {
      return {
        duplicate,
        created: null,
      };
    }

    const created = {
      ...payload,
      id: randomUUID().replaceAll("-", "").slice(0, 12),
    };
    database.carwashes = [...(database.carwashes ?? []), created];
    await writeFile(databasePath, `${JSON.stringify(database, null, 2)}\n`, "utf8");

    return { duplicate: null, created };
  });

  carwashCreateQueue = operation.then(
    () => undefined,
    () => undefined,
  );
  return operation;
};

const sendJson = (response, status, body) => {
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-allow-headers": "Content-Type",
  });
  response.end(JSON.stringify(body));
};

const readRequestBody = (request) =>
  new Promise((resolveBody, rejectBody) => {
    const chunks = [];
    let size = 0;
    let tooLarge = false;
    request.on("data", (chunk) => {
      if (tooLarge) return;
      size += chunk.length;
      if (size > maxBodyBytes) {
        tooLarge = true;
        chunks.length = 0;
        return;
      }
      chunks.push(chunk);
    });
    request.on("end", () => {
      if (tooLarge) {
        rejectBody(new Error("Размер запроса превышает 15 МБ"));
        return;
      }
      try {
        resolveBody(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        rejectBody(new Error("Некорректный JSON"));
      }
    });
    request.on("error", rejectBody);
  });

const server = createServer(async (request, response) => {
  if (request.method === "OPTIONS") {
    response.writeHead(204, {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "Content-Type",
    });
    response.end();
    return;
  }

  try {
    const url = new URL(request.url ?? "/", `http://${request.headers.host ?? "localhost"}`);
    const [, collection, id] = url.pathname.split("/");
    const database = await readDatabase();

    if (request.method === "GET" && collection && Array.isArray(database[collection])) {
      let result = database[collection];
      if (id) {
        const item = result.find((entry) => String(entry.id) === decodeURIComponent(id));
        sendJson(response, item ? 200 : 404, item ?? { message: "Запись не найдена" });
        return;
      }

      const where = url.searchParams.get("_where");
      if (where) {
        try {
          const filters = JSON.parse(where);
          result = result.filter((entry) =>
            Object.entries(filters).every(([key, condition]) =>
              condition && typeof condition === "object" && "eq" in condition
                ? String(entry[key]) === String(condition.eq)
                : entry[key] === condition,
            ),
          );
        } catch {
          sendJson(response, 400, { message: "Некорректный фильтр" });
          return;
        }
      }

      sendJson(response, 200, result);
      return;
    }

    if (request.method === "POST" && collection === "carwashes" && !id) {
      const payload = await readRequestBody(request);
      const { duplicate, created } = await persistNewCarwash(payload);
      if (duplicate) {
        sendJson(response, 409, {
          message:
            "Похоже, такая автомойка уже есть: совпадают город, название и адрес.",
          duplicateId: duplicate.id,
        });
        return;
      }

      sendJson(response, 201, created);
      return;
    }

    sendJson(response, 404, { message: "Маршрут не найден" });
  } catch (error) {
    sendJson(response, 400, {
      message: error instanceof Error ? error.message : "Ошибка сервера",
    });
  }
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Mock API запущен: http://localhost:${port}`);
});

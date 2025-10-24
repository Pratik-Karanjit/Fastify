import app from "./app.js";

const PORT = Number(process.env.PORT) || 8000;

const start = async () => {
  await app.listen({ port: PORT });
  console.log("Server started on port 8000");
};

start();

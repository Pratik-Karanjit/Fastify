import fastify from "fastify";
import cors, { fastifyCors } from "@fastify/cors";
import helmet, { fastifyHelmet } from "@fastify/helmet";
import { PrismaClient } from "./generated/prisma/index.js";
import authRoutes from "./routes/auth-routes.js";
import "dotenv/config";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import {
  serializerCompiler,
  validatorCompiler,
} from "fastify-type-provider-zod";
import dbPlugin from "./plugins/db-plugin.js";
import fastifyJwt from "@fastify/jwt";
import jwtConfig from "./utils/jwt-config.js";
import userRoutes from "./routes/user-routes.js";
import authPlugin from "./plugins/auth-plugin.js";

const app = fastify({
  logger: true,
}).withTypeProvider<ZodTypeProvider>();

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

app.register(dbPlugin);
app.register(fastifyCors);
app.register(fastifyHelmet);
app.register(fastifyJwt, jwtConfig);

app.register(authRoutes, { prefix: "/api/auth" });
app.register(userRoutes, { prefix: "/api" });
app.register(authPlugin);

app.get("/", async (request, reply) => {
  return { hello: "world" };
});

app.setErrorHandler(function (error, request, reply) {
  if ("validation" in error && Array.isArray((error as any).validation)) {
    const validationIssue = (error as any).validation;
    const errors = validationIssue.map(
      (issue: { instancePath: string; message: string }) => ({
        field: issue.instancePath.substring(1),
        message: issue.message,
      })
    );

    reply.status(422).send({
      message: "Please pass all the required fields",
      errors,
    });
  }
});

export default app;

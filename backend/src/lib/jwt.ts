import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import type { Role } from "./types";

export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
}

export function signToken(payload: JwtPayload): string {
  // Cada token tem um jti único. Sem ele, dois logins do mesmo usuário no
  // mesmo segundo geravam o MESMO JWT (o iat tem precisão de segundos) e o
  // hash da sessão colidia na constraint única de Session.tokenHash (P2002
  // no Postgres — os testes de integração falhavam no CI por isso, enquanto
  // em memória o problema ficava escondido).
  return jwt.sign({ ...payload, jti: crypto.randomUUID() }, env.jwtSecret, { expiresIn: env.jwtExpiresIn } as jwt.SignOptions);
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, env.jwtSecret) as JwtPayload;
}

export function isTokenExpiredError(err: unknown): boolean {
  return err instanceof jwt.TokenExpiredError;
}

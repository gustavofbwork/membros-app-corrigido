import { createHmac } from "crypto";
import { SignJWT, jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(
  (process.env.JWT_SECRET || "troque-este-segredo-em-producao") + ":previa"
);

const DURACAO_SESSAO_SEGUNDOS = 30;
export const COOKIE_PREVIA = "previa_token";

/**
 * Código de 6 dígitos derivado do minuto atual (relógio do servidor) — não
 * fica guardado em lugar nenhum, então funciona igual em qualquer instância
 * do servidor (Vercel roda várias em paralelo) sem precisar de um job
 * girando o código em segundo plano.
 */
export function codigoDoMinuto(deslocamentoMinutos = 0) {
  const bucket = Math.floor(Date.now() / 60000) + deslocamentoMinutos;
  const hash = createHmac("sha256", SECRET).update(String(bucket)).digest("hex");
  const numero = parseInt(hash.slice(0, 8), 16) % 1000000;
  return numero.toString().padStart(6, "0");
}

/** Segundos até o código atual expirar e um novo passar a valer. */
export function segundosAteProximoCodigo() {
  const agora = Date.now();
  return 60 - Math.floor((agora % 60000) / 1000);
}

export function codigoEhValido(codigoDigitado: string) {
  return codigoDigitado === codigoDoMinuto(0);
}

type PayloadPrevia = { tipo: "previa"; exp: number };

/** Assina um token de acesso à prévia, válido por no máximo 60 segundos. */
export async function assinarTokenPrevia() {
  return new SignJWT({ tipo: "previa" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${DURACAO_SESSAO_SEGUNDOS}s`)
    .sign(SECRET);
}

export async function verificarTokenPrevia(token: string): Promise<PayloadPrevia | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    if (payload.tipo !== "previa") return null;
    return payload as unknown as PayloadPrevia;
  } catch {
    return null;
  }
}

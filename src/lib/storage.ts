import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";

/**
 * Funciona tanto com Cloudflare R2 quanto com Amazon S3 — os dois falam a
 * mesma API (S3-compatível). Pra usar R2, STORAGE_ENDPOINT é a URL da conta
 * R2 (https://<ACCOUNT_ID>.r2.cloudflarestorage.com) e STORAGE_REGION pode
 * ficar "auto". Pra usar S3 de verdade, deixe STORAGE_ENDPOINT em branco e
 * informe a região certa (ex: "us-east-1").
 */
function obterClienteStorage() {
  const endpoint = process.env.STORAGE_ENDPOINT || undefined;
  const region = process.env.STORAGE_REGION || "auto";

  return new S3Client({
    region,
    endpoint,
    forcePathStyle: !!endpoint, // necessário pra R2 e endpoints customizados
    credentials: {
      accessKeyId: process.env.STORAGE_ACCESS_KEY_ID || "",
      secretAccessKey: process.env.STORAGE_SECRET_ACCESS_KEY || "",
    },
  });
}

function bucket() {
  const nome = process.env.STORAGE_BUCKET;
  if (!nome) throw new Error("STORAGE_BUCKET não configurado");
  return nome;
}

/**
 * Gera uma URL assinada de UPLOAD (PUT). O admin faz upload direto do
 * navegador pro bucket, sem passar pelo nosso servidor — importante pra
 * arquivos de vídeo grandes.
 */
export async function gerarUrlUpload(params: {
  pasta: "conteudo" | "capas";
  nomeOriginal: string;
  tipoConteudo: string;
}) {
  const extensao = params.nomeOriginal.includes(".")
    ? params.nomeOriginal.split(".").pop()
    : undefined;
  const chave = `${params.pasta}/${randomUUID()}${extensao ? `.${extensao}` : ""}`;

  const client = obterClienteStorage();
  const comando = new PutObjectCommand({
    Bucket: bucket(),
    Key: chave,
    ContentType: params.tipoConteudo,
  });

  const url = await getSignedUrl(client, comando, { expiresIn: 60 * 10 }); // 10 min pra fazer o upload
  return { url, chave };
}

/**
 * Gera uma URL assinada de LEITURA (GET), temporária. É isso que entrega o
 * arquivo pro cliente que tem acesso — nunca guardamos/expomos um link
 * permanente, pra evitar vazamento por compartilhamento de link.
 */
export async function gerarUrlLeitura(chave: string, expiraEmSegundos = 60 * 30) {
  const client = obterClienteStorage();
  const comando = new GetObjectCommand({ Bucket: bucket(), Key: chave });
  return getSignedUrl(client, comando, { expiresIn: expiraEmSegundos });
}

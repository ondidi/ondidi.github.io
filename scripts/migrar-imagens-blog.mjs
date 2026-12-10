
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config({ path: ".env.local" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("URL ou chave secreta não encontrada no .env.local.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);
const bucket = "artigos";

function converterBase64(valor) {
  const resultado = valor.match(/^data:image\/([a-zA-Z0-9.+-]+);base64,(.+)$/s);

  if (!resultado) {
    throw new Error("Formato Base64 de imagem não reconhecido.");
  }

  const extensaoOriginal = resultado[1].toLowerCase();
  const extensao =
    extensaoOriginal === "jpeg" ? "jpg" : extensaoOriginal;

  const buffer = Buffer.from(resultado[2], "base64");

  let contentType = `image/${extensaoOriginal}`;
  if (extensao === "jpg") contentType = "image/jpeg";

  return { buffer, extensao, contentType };
}

async function migrar() {
  const { data: artigos, error } = await supabase
    .from("artigos")
    .select("id, titulo, imagem_principal")
    .like("imagem_principal", "data:image/%")
    .order("id");

  if (error) {
    throw new Error(`Erro ao consultar artigos: ${error.message}`);
  }

  console.log(`Encontrados ${artigos.length} artigos com imagem Base64.`);

  for (const artigo of artigos) {
    try {
      const { buffer, extensao, contentType } = converterBase64(
        artigo.imagem_principal
      );

      const caminho = `${artigo.id}/imagem-principal.${extensao}`;

      console.log(
        `Enviando artigo ${artigo.id}: ${artigo.titulo} (${(buffer.length / 1024 / 1024).toFixed(2)} MB)`
      );

      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(caminho, buffer, {
          contentType,
          upsert: true,
        });

      if (uploadError) {
        console.error(`Falha no artigo ${artigo.id}: ${uploadError.message}`);
        continue;
      }

      const { data: urlData } = supabase.storage
        .from(bucket)
        .getPublicUrl(caminho);

      console.log(`Upload concluído: ${urlData.publicUrl}`);
    } catch (error) {
      console.error(
        `Erro no artigo ${artigo.id}:`,
        error instanceof Error ? error.message : error
      );
    }
  }

  console.log(
    "\nProcesso finalizado. A tabela artigos não foi modificada."
  );
}

migrar().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

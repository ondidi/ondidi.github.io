import { supabase } from "@/lib/supabase";

export class BlogService {

    
async getArtigos() {
        const inicio = Date.now();

        const { data, error } = await supabase
            .from("artigos")
            .select("id, titulo, slug, chamada, data_publicacao")
            .order("data_publicacao", { ascending: false })
            .limit(5);

        if (error) {
            console.error("[Blog] Erro Supabase:", error);
            return [];
        }

        if (!data || data.length === 0) return [];

        const artigoDestaque = data[0];

        const { data: imagem, error: erroImagem } = await supabase
            .from("artigos")
            .select("imagem_principal")
            .eq("id", artigoDestaque.id)
            .single();

        if (erroImagem) {
            console.error("[Blog] Erro ao buscar imagem:", erroImagem);
        }

        const artigos = data.map((artigo, index) => ({
            ...artigo,
            imagem_principal: index === 0
                ? imagem?.imagem_principal ?? ""
                : ""
        }));

        console.log(`[Blog] Consulta do blog: ${Date.now() - inicio} ms`);
        console.log("[Blog] Imagem do destaque:", artigos[0].imagem_principal);

        return artigos;
    }

    async getArtigoBySlug(slug: string) {

        const { data, error } = await supabase
            .from("artigos")
            .select("*")
            .eq("slug", slug)
            .single();

        if (error) {
            console.error(error);
            return null;
        }

        return data;
    }

}

export const blogService = new BlogService();
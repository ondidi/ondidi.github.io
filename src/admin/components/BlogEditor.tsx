"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import { supabase } from "@/lib/supabase";

import AdminSidebar from "@/admin/components/AdminSidebar";
import AdminHeader from "@/admin/components/AdminHeader";

import "@/admin/styles/BlogEditor.css";

export default function BlogEditor() {
  const [menuOpen, setMenuOpen] = useState(false);

  const params = useParams();
  const id = params?.id as string | undefined;

  const [titulo, setTitulo] = useState("");
  const [chamada, setChamada] = useState("");
  const [tituloCompleto, setTituloCompleto] = useState("");
  const [destaque, setDestaque] = useState("");
  const [textoCompleto, setTextoCompleto] = useState("");
  const [dataPublicacao, setDataPublicacao] = useState("");
  const [tempoLeitura, setTempoLeitura] = useState("");
  const [imagemPrincipal, setImagemPrincipal] = useState("");
  const [imagemArquivo, setImagemArquivo] = useState<File | null>(null);
  const [imagemPreview, setImagemPreview] = useState("");

  useEffect(() => {
    async function carregarArtigo() {
      if (!id) return;

      const { data, error } = await supabase
        .from("artigos")
        .select("*")
        .eq("id", id)
        .single();

      console.log("ARTIGO EDIÇÃO:", data);
      console.log("ERRO:", error);

      if (!data) return;

      setTitulo(data.titulo || "");
      setChamada(data.chamada || "");
      setTituloCompleto(data.titulo_completo || "");
      setDestaque(data.destaque || "");
      setTextoCompleto(data.texto_completo || "");
      setDataPublicacao(data.data_publicacao || "");
      setTempoLeitura(data.tempo_leitura || "");
      setImagemPrincipal(data.imagem_principal || "");
      setImagemPreview(data.imagem_principal || "");
    }

    carregarArtigo();
  }, [id]);

  
  async function publicar() {
    const slug = titulo
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");

    // Primeiro salva o artigo e obtém seu ID
    const dadosArtigo = {
      titulo,
      slug,
      chamada,
      titulo_completo: tituloCompleto,
      destaque,
      texto_completo: textoCompleto,
      data_publicacao: dataPublicacao,
      tempo_leitura: tempoLeitura,
      status: "Publicado",
    };

    let resultado;

    if (id) {
      resultado = await supabase
        .from("artigos")
        .update(dadosArtigo)
        .eq("id", id)
        .select("id")
        .single();
    } else {
      resultado = await supabase
        .from("artigos")
        .insert([{
          ...dadosArtigo,
          destaque_home: false,
        }])
        .select("id")
        .single();
    }

    if (resultado.error || !resultado.data) {
      console.error(resultado.error);
      alert("Erro ao salvar artigo.");
      return;
    }

    const artigoId = resultado.data.id;

    // Se uma nova foto foi selecionada, envia ao Storage
    if (imagemArquivo) {

        const { data: sessao } = await supabase.auth.getSession();

        console.log("[Blog] Sessão:", {
          autenticado: !!sessao.session,
          usuario: sessao.session?.user.id,
          role: sessao.session?.user.role
        });

      const extensao = imagemArquivo.name.split(".").pop()?.toLowerCase() || "png";
      const nomeArquivo = `imagem-principal.${extensao}`;
      const caminho = `${artigoId}/${nomeArquivo}`;

      const { error: uploadError } = await supabase.storage
        .from("artigos")
        .upload(caminho, imagemArquivo, {
          upsert: true,
          contentType: imagemArquivo.type,
        });

      if (uploadError) {
        console.error(uploadError);
        alert("Artigo salvo, mas houve erro no envio da imagem.");
        return;
      }

      const { data: urlData } = supabase.storage
        .from("artigos")
        .getPublicUrl(caminho);

      const { error: imagemError } = await supabase
        .from("artigos")
        .update({
          imagem_principal: `${urlData.publicUrl}?v=${Date.now()}`,
        })
        .eq("id", artigoId);

      if (imagemError) {
        console.error(imagemError);
        alert("Artigo salvo, mas não foi possível atualizar a imagem.");
        return;
      }
    }

    alert(
      id
        ? "Artigo atualizado com sucesso!"
        : "Artigo publicado com sucesso!"
    );
  }


  return (
    <div className="admin-page">
      <AdminSidebar
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
      />

      <div className="admin-content">
        <AdminHeader setMenuOpen={setMenuOpen} />

        <div className="section-title">
          Texto chamada blog
        </div>

        <div className="blog-chamada">

          <div className="upload-principal">
            {imagemPreview || imagemPrincipal ? (
              <img
                src={imagemPreview || imagemPrincipal}
                alt="Preview"
                className="preview-imagem"
              />
            ) : (
              <div className="upload-placeholder">
                <img
                  src="/img/icons/camera.svg"
                  alt="Selecionar imagem"
                />

                <span>Selecionar foto</span>
              </div>
            )}

            <input
              className="input-upload"
              type="file"
              accept="image/*"
              onChange={(e) => {
              const arquivo = e.target.files?.[0];

              if (!arquivo) return;

              setImagemArquivo(arquivo);
              setImagemPreview(URL.createObjectURL(arquivo));
            }}
            />
          </div>

          <div className="blog-chamada-form">
            <input
              type="text"
              placeholder="Título"
              value={titulo}
              onChange={(e) =>
                setTitulo(e.target.value)
              }
            />

            <textarea
              placeholder="Chamada última publicação"
              value={chamada}
              onChange={(e) =>
                setChamada(e.target.value)
              }
            />
          </div>

          <div className="blog-home">
            <label>
              <input type="checkbox" />
              Destacar na Home
            </label>

            <small>
              Últimos 5 destaques na página principal
            </small>
          </div>
        </div>

        <div className="section-title">
          Texto completo blog
        </div>

        <div className="blog-completo">
          <div className="col-esquerda">
            <input
              type="date"
              value={dataPublicacao}
              onChange={(e) =>
                setDataPublicacao(e.target.value)
              }
            />

            <input
              type="text"
              placeholder="Tempo médio de leitura"
              value={tempoLeitura}
              onChange={(e) =>
                setTempoLeitura(e.target.value)
              }
            />
          </div>

          <div className="col-direita">
            <input
              type="text"
              placeholder="Título"
              value={tituloCompleto}
              onChange={(e) =>
                setTituloCompleto(e.target.value)
              }
            />
                        <textarea
              placeholder="Destaque do texto"
              value={destaque}
              onChange={(e) =>
                setDestaque(e.target.value)
              }
            />
          </div>
        </div>

        <div className="texto-principal">
          <textarea
            placeholder="Texto completo da publicação..."
            value={textoCompleto}
            onChange={(e) =>
              setTextoCompleto(e.target.value)
            }
          />
        </div>

        <div className="blog-acoes">
          <button
            className="btn-rascunho"
            disabled
          >
            Rascunho (em construção)
          </button>

          <button
            className="btn-publicar"
            onClick={publicar}
          >
            Publicar
          </button>
        </div>
      </div>
        </div>
  );
}
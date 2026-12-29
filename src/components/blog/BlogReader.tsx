
"use client";

import { useState } from "react";
import Image from "next/image";

import BlogArticleMeta from "./BlogArticleMeta";
import BlogArticleContent from "./BlogArticleContent";

import styles from "./BlogReader.module.css";

type Props = {
    artigos: any[];
    artigoInicial: any;
};

export default function BlogReader({
    artigos,
    artigoInicial
}: Props) {

    const [artigo, setArtigo] = useState(artigoInicial);
    const [fontScale, setFontScale] = useState(0);
    const [loading, setLoading] = useState(false);
    const [erro, setErro] = useState("");

    async function selecionarArtigo(slug: string) {

        if (slug === artigo?.slug) return;

        setLoading(true);
        setErro("");
        setFontScale(0);

        try {
            const response = await fetch(
                `/api/blog/${encodeURIComponent(slug)}`
            );

            if (!response.ok) {
                throw new Error("Não foi possível carregar o artigo.");
            }

            const novoArtigo = await response.json();

            setArtigo(novoArtigo);

        } catch (error) {
            console.error(error);
            setErro("Não foi possível carregar este texto.");
        } finally {
            setLoading(false);
        }
    }

    function increase() {
        setFontScale(scale => Math.min(scale + 0.1, 0.8));
    }

    function decrease() {
        setFontScale(scale => Math.max(scale - 0.4, -0.4));
    }

    function formatarData(data: string) {
        if (!data) return "";

        const [ano, mes, dia] = data.split("-");

        return `${dia}/${mes}/${ano}`;
    }

    return (
        <div className={styles.reader}>

            <main className={styles.articleArea}>

                {artigo && (
                    <>
                        <header className={styles.articleHeader}>

                            <h1>{artigo.titulo}</h1>

                            {artigo.chamada && (
                                <p>{artigo.chamada}</p>
                            )}

                        </header>

                        <BlogArticleMeta
                            artigo={artigo}
                            increase={increase}
                            decrease={decrease}
                        />

                        {loading && (
                            <p className={styles.loading}>
                                Carregando texto...
                            </p>
                        )}

                        {erro && (
                            <p className={styles.error}>
                                {erro}
                            </p>
                        )}

                        {!loading && (
                            <BlogArticleContent
                                artigo={artigo}
                                fontScale={fontScale}
                            />
                        )}
                    </>
                )}

                {!artigo && (
                    <p>Nenhum artigo disponível.</p>
                )}

            </main>

            <aside className={styles.sidebar}>

                <h2>Todos os textos</h2>

                <p className={styles.counter}>
                    {artigos.length} publicações
                </p>

                <div className={styles.articleList}>

                    {artigos.map((item) => (

                        <button
                            key={item.id}
                            type="button"
                            onClick={() => selecionarArtigo(item.slug)}
                            className={`${styles.listItem} ${
                                artigo?.slug === item.slug
                                    ? styles.active
                                    : ""
                            }`}
                        >

                            <div className={styles.thumbnail}>

                                {item.imagem_principal && (
                                    <Image
                                        src={item.imagem_principal}
                                        alt={item.titulo}
                                        fill
                                        unoptimized
                                        sizes="80px"
                                    />
                                )}

                            </div>

                            <div className={styles.itemInfo}>

                                <strong>{item.titulo}</strong>

                                <span>
                                    {formatarData(item.data_publicacao)}
                                </span>

                            </div>

                        </button>

                    ))}

                </div>

            </aside>

        </div>
    );
}

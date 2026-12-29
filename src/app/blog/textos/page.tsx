
import type { Metadata } from "next";

import PageLayout from "@/components/layout/PageLayout";
import BlogHero from "@/components/blog/BlogHero";
import BlogReader from "@/components/blog/BlogReader";

import { blogService } from "@/services/blog.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: "Textos | Ondids",
    description:
        "Reflexões, histórias, ideias e experiências de Diógenes Pasqualini.",
    alternates: {
        canonical: "https://ondids.com.br/blog/textos",
    },
};

export default async function TextosPage() {

    const artigos = await blogService.getTextos();

    const artigoInicial = artigos.length
        ? await blogService.getArtigoBySlug(artigos[0].slug)
        : null;

    return (
        <PageLayout>

            <BlogHero />

            <BlogReader
                artigos={artigos}
                artigoInicial={artigoInicial}
            />

        </PageLayout>
    );
}

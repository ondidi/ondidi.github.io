
import { NextResponse } from "next/server";
import { blogService } from "@/services/blog.service";

type Props = {
    params: Promise<{
        slug: string;
    }>;
};

export async function GET(
    request: Request,
    { params }: Props
) {
    try {
        const { slug } = await params;

        const artigo = await blogService.getArtigoBySlug(slug);

        if (!artigo) {
            return NextResponse.json(
                { error: "Artigo não encontrado" },
                { status: 404 }
            );
        }

        return NextResponse.json(artigo, {
            headers: {
                "Cache-Control": "no-store"
            }
        });

    } catch (error) {
        console.error("[API Blog] Erro:", error);

        return NextResponse.json(
            { error: "Erro interno ao carregar artigo" },
            { status: 500 }
        );
    }
}

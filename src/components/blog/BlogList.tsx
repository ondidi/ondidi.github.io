
import Image from "next/image";
import Link from "next/link";
import styles from "./BlogList.module.css";

type Props = {
    artigos: any[];
};

function formatarData(data: string) {
    if (!data) return "";

    const [ano, mes, dia] = data.split("-");

    if (!ano || !mes || !dia) return data;

    return `${dia}/${mes}/${ano}`;
}

export default function BlogList({ artigos }: Props) {

    if (!artigos?.length) {
        return <p>Nenhum texto publicado encontrado.</p>;
    }

    return (
        <section className={styles.list}>

            {artigos.map((artigo) => (

                <Link
                    key={artigo.id}
                    href={`/blog/${artigo.slug}`}
                    className={styles.item}
                >

                    <div className={styles.imageWrapper}>
                        {artigo.imagem_principal ? (
                            <Image
                                src={artigo.imagem_principal}
                                alt={artigo.titulo}
                                width={110}
                                height={90}
                                unoptimized
                                className={styles.image}
                            />
                        ) : (
                            <div className={styles.placeholder}>
                                <span>Ondids</span>
                            </div>
                        )}
                    </div>

                    <div className={styles.content}>

                        <h2>{artigo.titulo}</h2>

                        <span className={styles.date}>
                            <span>▦</span>
                            {formatarData(artigo.data_publicacao)}
                        </span>

                    </div>

                </Link>

            ))}

        </section>
    );
}

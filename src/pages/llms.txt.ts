import { getCollection } from "astro:content";
import { postHref, visiblePosts, type Post } from "@/lib/posts";
import { siteConfig } from "@/config/site";

/**
 * llms.txt gerado no build (rota /llms.txt). As seções fixas — sobre o site,
 * metodologia, guias rápidos, categorias e páginas institucionais — ficam
 * aqui, iguais às do arquivo estático anterior; a lista de artigos é gerada
 * a partir dos posts publicados, agrupada por categoria, na ordem de
 * publicação (mais antigo primeiro). Post sem excerpt entra só com título
 * e link, sem resumo inventado.
 */
const byOldest = (a: Post, b: Post) => a.data.date.getTime() - b.data.date.getTime();

const articleLine = (post: Post) => {
  const url = `${siteConfig.siteUrl}${postHref(post)}`;
  return post.data.excerpt
    ? `- [${post.data.title}](${url}): ${post.data.excerpt}`
    : `- [${post.data.title}](${url})`;
};

const articleSection = (titulo: string, posts: Post[]) =>
  posts.length === 0 ? [] : [`## ${titulo}`, "", ...posts.map(articleLine), ""];

export async function GET() {
  const posts = visiblePosts(await getCollection("posts"));
  const barracas = posts.filter((post) => post.data.category === "Barracas").sort(byOldest);
  const outros = posts.filter((post) => post.data.category !== "Barracas").sort(byOldest);

  const body = [
    `# Diário de Mochileiro`,
    ``,
    `> Blog brasileiro de análises, comparativos e guias de equipamentos para camping, mochilão e motocamping. Foco em dados confirmados do fabricante e em relatos reais de compradores no Brasil, com recomendação por perfil de uso — não há uma única "melhor barraca" para todos.`,
    ``,
    `## Sobre o site`,
    ``,
    `- Site: ${siteConfig.siteUrl}/`,
    `- Idioma: português brasileiro (pt-BR)`,
    `- Público: campistas, mochileiros e motocampistas no Brasil`,
    `- Monetização: links de afiliados (Mercado Livre e outros marketplaces). A compra pelo link não custa nada a mais para o leitor e gera comissão para o site. Ver: ${siteConfig.siteUrl}/divulgacao-de-afiliados/`,
    ``,
    `## Metodologia`,
    ``,
    `- Só entra no comparativo especificação publicada no anúncio oficial ou pelo fabricante. Campo ausente fica ausente, não é estimado.`,
    `- Avaliações de compradores são lidas individualmente. Elogio sem detalhe conta pouco; crítica com contexto de uso conta muito.`,
    `- Cada produto é recomendado por perfil: solo/trekking, casal, família, motocamping, camping de carro, tempo firme ou chuva forte.`,
    `- A equipe não realiza testes físicos proprietários. As experiências citadas são de compradores reais e reviews públicos, e não devem ser interpretadas como testes controlados.`,
    ``,
    ...articleSection("Artigos principais — Barracas", barracas),
    ...articleSection("Artigos principais — Outros equipamentos", outros),
    `## Guias rápidos`,
    ``,
    `- Coluna d'água: 600 mm é chuva fraca; 2.000 a 2.500 mm cobre chuva moderada a forte; 6.000 mm é nível técnico. A Quechua usa teste de chuveiro (mm/h/m²), que não se converte diretamente para coluna d'água em mm.`,
    `- Volume de mochila: 1-3 dias: 30-40L; 3-5 dias: 40-60L; mais de 5 dias: 60L+.`,
    `- Capacidade anunciada de barraca é medida em sacos de dormir lado a lado, sem bagagem. Na prática, o conforto real costuma ser para menos pessoas que o anunciado.`,
    `- R-Value de isolante: verão R 1-2; primavera/outono R 3-4; inverno R 5+.`,
    ``,
    `## Categorias`,
    ``,
    `- [Barracas](${siteConfig.siteUrl}/category/barracas/)`,
    `- [Cozinha de Camping](${siteConfig.siteUrl}/category/cozinha-de-camping/)`,
    `- [Todos os artigos](${siteConfig.siteUrl}/posts/)`,
    ``,
    `## Páginas institucionais`,
    ``,
    `- [Quem somos](${siteConfig.siteUrl}/quem-somos/)`,
    `- [Divulgação de afiliados](${siteConfig.siteUrl}/divulgacao-de-afiliados/)`,
    `- [Contato](${siteConfig.siteUrl}/contato/)`,
    `- [Política de privacidade](${siteConfig.siteUrl}/politica-de-privacidade/)`,
    `- [Termos de uso](${siteConfig.siteUrl}/termos-de-uso/)`,
  ];

  return new Response(body.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}

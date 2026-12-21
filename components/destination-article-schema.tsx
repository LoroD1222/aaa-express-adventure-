import { JsonLd } from "@/lib/seo";
import { company, origin } from "@/lib/site";
import type { DestinationEditorial } from "@/lib/destination-editorial-model";

function articleQuestions(body: DestinationEditorial["body"]) {
  const questions: { question: string; answer: string }[] = [];
  let inFaq = false;
  for (const block of body) {
    if (block._type !== "block") continue;
    const text = block.children.map(child => child.text).join("").trim();
    if (block.style === "h2") inFaq = /^frequently asked questions$/i.test(text);
    if (!inFaq) continue;
    if (block.style === "h3") {
      questions.push({ question: text, answer: "" });
    } else if ((!block.style || block.style === "normal") && questions.length) {
      const current = questions[questions.length - 1];
      current.answer = [current.answer, text].filter(Boolean).join(" ");
    }
  }
  return questions.filter(item => item.question && item.answer);
}

export function DestinationArticleSchema({ page, path, image }: {
  page: DestinationEditorial;
  path: string;
  image: string;
}) {
  const faqs = articleQuestions(page.body);
  return (
    <>
      <JsonLd value={{
        "@context": "https://schema.org",
        "@type": "Article",
        headline: page.title,
        description: page.description,
        mainEntityOfPage: origin + path,
        image: new URL(image, origin).href,
        dateModified: page.modifiedAt ?? undefined,
        author: { "@type": "Organization", name: company, url: origin },
      }} />
      {faqs.length > 0 && <JsonLd value={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      }} />}
    </>
  );
}

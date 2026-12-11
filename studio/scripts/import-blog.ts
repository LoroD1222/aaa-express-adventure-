import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { getCliClient } from "sanity/cli";
import archive from "../../lib/blog-archive.json";
import { blogPost } from "../../lib/blog-model";

async function main() {
  const posts = blogPost.array().parse(archive);
  for (const post of posts) {
    for (const image of [post.cover, ...post.body.filter(block => block._type === "tripImage")]) {
      if (!existsSync(fileURLToPath(new URL("../../public" + image.bundledPath, import.meta.url)))) {
        throw new Error("Missing photo " + image.bundledPath);
      }
    }
  }
  console.log(`Validated ${posts.length} articles and their local photos.`);
  if (!process.argv.includes("--apply")) return;

  const client = getCliClient({apiVersion:"2025-02-19"});
  const settings = client.config();
  if (settings.projectId !== "5grwsjtg" || settings.dataset !== "production") {
    throw new Error("Expected the AAA Express Adventure project and dataset.");
  }
  const marker = "aaaBlogImport-wordpress-v1";
  if (await client.getDocument(marker)) {
    console.log("This archive has already been imported.");
    return;
  }
  const existing = await client.withConfig({perspective:"raw"}).fetch<{_id:string; slug:string}[]>(
    '*[_type == "aaaBlogPost" && (slug.current in $slugs || _id in $ids)]{_id, "slug": slug.current}',
    { slugs: posts.map(p => p.slug.current), ids: posts.flatMap(p=>[p._id, "drafts."+p._id]) },
  );
  if (existing.length) throw new Error("Resolve existing article IDs or slugs before importing: "+existing.map(p=>p._id).join(", "));
  const transaction = client.transaction();
  for (const post of archive) transaction.create(post);
  await transaction.create({_id:marker, _type:"aaaBlogImport", completedAt:new Date().toISOString()}).commit();
  console.log("Imported the WordPress archive.");
}
main().catch(error => { console.error(error); process.exitCode = 1; });

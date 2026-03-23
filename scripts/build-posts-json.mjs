import fs from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const POSTS_DIR = path.join(ROOT, "BlogPosts");
const OUT_FILE = path.join(ROOT, "content", "posts.json");
const VALID_CATEGORIES = new Set(["快讯", "深度", "书房"]);

const CHECK_ONLY = process.argv.includes("--check");

function fail(message) {
  console.error(`Error: ${message}`);
  process.exit(1);
}

function parseFrontmatter(markdown, filename) {
  if (!markdown.startsWith("---\n")) {
    fail(`${filename}: missing frontmatter start '---'`);
  }

  const end = markdown.indexOf("\n---\n", 4);
  if (end === -1) {
    fail(`${filename}: missing frontmatter end '---'`);
  }

  const rawFrontmatter = markdown.slice(4, end).trim();
  const body = markdown.slice(end + 5).trim();

  const data = {};
  for (const line of rawFrontmatter.split("\n")) {
    const i = line.indexOf(":");
    if (i <= 0) {
      fail(`${filename}: invalid frontmatter line '${line}'`);
    }
    const key = line.slice(0, i).trim();
    const value = line.slice(i + 1).trim();
    data[key] = value;
  }

  return { data, body };
}

function bodyToParagraphs(body) {
  return body
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function assertRequired(data, filename, key) {
  if (!data[key]) {
    fail(`${filename}: missing required field '${key}'`);
  }
}

function assertDate(value, filename) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    fail(`${filename}: date must be YYYY-MM-DD`);
  }
}

function assertSlug(value, filename) {
  if (!/^[a-z0-9-]+$/.test(value)) {
    fail(`${filename}: slug should use lowercase letters, numbers, hyphen`);
  }
}

async function main() {
  let files;
  try {
    files = await fs.readdir(POSTS_DIR);
  } catch {
    fail(`BlogPosts directory not found: ${POSTS_DIR}`);
  }

  const markdownFiles = files
    .filter((name) => /^\d{4}-\d{2}-\d{2}-.+\.md$/.test(name))
    .sort();
  if (markdownFiles.length === 0) {
    fail("no post markdown files found in BlogPosts/ (expected YYYY-MM-DD-slug.md)");
  }

  const posts = [];
  const slugSet = new Set();

  for (const filename of markdownFiles) {
    const filePath = path.join(POSTS_DIR, filename);
    const markdown = await fs.readFile(filePath, "utf8");
    const { data, body } = parseFrontmatter(markdown, filename);

    for (const key of ["title", "slug", "category", "author", "date", "summary"]) {
      assertRequired(data, filename, key);
    }

    assertSlug(data.slug, filename);
    assertDate(data.date, filename);

    if (!VALID_CATEGORIES.has(data.category)) {
      fail(`${filename}: category must be one of 快讯/深度/书房`);
    }

    if (slugSet.has(data.slug)) {
      fail(`${filename}: duplicate slug '${data.slug}'`);
    }
    slugSet.add(data.slug);

    const content = bodyToParagraphs(body);
    if (content.length === 0) {
      fail(`${filename}: body is empty`);
    }

    posts.push({
      slug: data.slug,
      title: data.title,
      category: data.category,
      author: data.author,
      date: data.date,
      summary: data.summary,
      content,
    });
  }

  posts.sort((a, b) => new Date(b.date) - new Date(a.date));

  if (CHECK_ONLY) {
    console.log(`Posts check passed: ${posts.length} file(s).`);
    return;
  }

  await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
  await fs.writeFile(OUT_FILE, `${JSON.stringify(posts, null, 2)}\n`, "utf8");
  console.log(`Generated ${path.relative(ROOT, OUT_FILE)} from ${markdownFiles.length} markdown file(s).`);
}

main().catch((error) => {
  fail(error instanceof Error ? error.message : String(error));
});

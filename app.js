const POSTS_URL = "content/posts.json";
const VALID_CATEGORIES = ["快讯", "深度", "书房"];
const SITE_NAME = "蘅芜小记的博客网站";

document.addEventListener("DOMContentLoaded", async () => {
  const page = document.body.dataset.page;
  markActiveNav(page);

  if (page === "about") {
    return;
  }

  try {
    const posts = await loadPosts();

    if (page === "home") {
      renderHome(posts);
    } else if (page === "category") {
      renderCategory(posts);
    } else if (page === "post") {
      renderPost(posts);
    }
  } catch (error) {
    console.error(error);
    renderErrorState("内容暂时无法加载。请稍后再试。");
  }
});

async function loadPosts() {
  const response = await fetch(POSTS_URL);

  if (!response.ok) {
    throw new Error(`Failed to load posts: ${response.status}`);
  }

  const posts = await response.json();
  return [...posts].sort((a, b) => new Date(b.date) - new Date(a.date));
}

function renderHome(posts) {
  document.title = `${SITE_NAME} | 最近更新`;
  const container = document.getElementById("post-list");
  const count = document.getElementById("home-count");
  if (count) {
    count.textContent = `当前共 ${posts.length} 篇文章，按时间倒序发布。`;
  }
  container.innerHTML = posts.map((post, index) => createPostItemMarkup(post, index)).join("");
}

function renderCategory(posts) {
  const params = new URLSearchParams(window.location.search);
  const defaultCategory = document.body.dataset.defaultCategory || "";
  const category = params.get("name") || defaultCategory;
  const title = document.getElementById("category-title");
  const description = document.getElementById("category-description");

  if (!VALID_CATEGORIES.includes(category)) {
    document.title = `${SITE_NAME} | 分类不存在`;
    title.textContent = "分类不存在";
    description.textContent = "你访问的栏目不存在，可返回最近更新继续浏览。";
    renderErrorState("未找到对应分类。", "post-list");
    return;
  }

  markActiveNav(category);

  document.title = `${SITE_NAME} | ${category}`;
  title.textContent = category;
  description.textContent = getCategoryDescription(category);

  const filteredPosts = posts.filter((post) => post.category === category);
  const container = document.getElementById("post-list");
  const count = document.getElementById("category-count");
  if (count) {
    count.textContent = `该栏目当前共 ${filteredPosts.length} 篇文章。`;
  }

  if (filteredPosts.length === 0) {
    container.innerHTML = createEmptyStateMarkup("这个分类下还没有文章。");
    return;
  }

  container.innerHTML = filteredPosts
    .map((post, index) => createPostItemMarkup(post, index))
    .join("");
}

function renderPost(posts) {
  const params = new URLSearchParams(window.location.search);
  const defaultSlug = document.body.dataset.defaultSlug || "";
  const slug = params.get("slug") || defaultSlug;
  const post = posts.find((item) => item.slug === slug);
  const article = document.getElementById("post-article");

  if (!post) {
    document.title = `${SITE_NAME} | 文章不存在`;
    article.innerHTML = createEmptyStateMarkup(
      "未找到对应文章。你可以返回最近更新继续阅读。"
    );
    return;
  }

  document.title = `${SITE_NAME} | ${post.title}`;
  markActiveNav(post.category);

  const bodyMarkup = post.content
    .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
    .join("");

  article.innerHTML = `
    <header class="article-header">
      <p class="eyebrow">${post.category}</p>
      <h1 class="article-title">${escapeHtml(post.title)}</h1>
      <p class="article-meta">${escapeHtml(post.author)} / ${formatDisplayDate(post.date)}</p>
    </header>
    <section class="article-body">
      ${bodyMarkup}
    </section>
    <footer class="article-footer">
      <a href="category.html?name=${encodeURIComponent(post.category)}">返回${escapeHtml(
        post.category
      )}</a>
    </footer>
  `;
}

function createPostItemMarkup(post, index) {
  return `
    <article class="post-item" style="--stagger:${index * 45}ms;">
      <div class="post-main">
        <h2 class="post-title">
          <a href="post.html?slug=${encodeURIComponent(post.slug)}">${escapeHtml(post.title)}</a>
        </h2>
        <p class="post-meta">${escapeHtml(post.author)} / ${formatDisplayDate(post.date)}</p>
        <p class="post-summary">${escapeHtml(post.summary)}</p>
      </div>
      <div class="post-category">${escapeHtml(post.category)}</div>
    </article>
  `;
}

function createEmptyStateMarkup(message) {
  return `
    <div class="empty-state">
      <p>${escapeHtml(message)}</p>
      <p><a href="index.html">返回最近更新</a></p>
    </div>
  `;
}

function renderErrorState(message, targetId = "post-list") {
  const target = document.getElementById(targetId) || document.querySelector(".page-main");

  if (!target) {
    return;
  }

  target.innerHTML = createEmptyStateMarkup(message);
}

function markActiveNav(key) {
  const links = document.querySelectorAll("[data-nav]");
  links.forEach((link) => {
    const isActive = link.dataset.nav === key;
    link.classList.toggle("is-active", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function getCategoryDescription(category) {
  const descriptions = {
    快讯: "偏向快速记录与判断，适合 AI / 科技资讯的二次整理与即时报导。",
    深度: "保留更完整的论证空间，用于专题式观察、方法拆解与长期问题。",
    书房: "放下效率焦虑，写阅读、观影、工具与个人兴趣留下来的余味。",
  };

  return descriptions[category];
}

function formatDisplayDate(dateString) {
  const formatter = new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return formatter.format(new Date(dateString));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

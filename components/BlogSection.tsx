import Image from "next/image";
import { ExternalLink } from "./ExternalLink";

const SITE_URL = "https://greedyadventures.com";

interface BlogPost {
  slug: string;
  title: string;
  image: string;
  alt: string;
  width: number;
  height: number;
}

const BLOG_POSTS: BlogPost[] = [
  {
    slug: "skydiving-in-dubai-palm-dropzone",
    title: "Skydiving in Dubai: Ultimate Guide to Palm Dropzone",
    image: "/images/blog/dubai-palm-dropzone.webp",
    alt: "A smiling tandem pair in freefall, arms out, with Palm Jumeirah far below",
    width: 2400,
    height: 1350,
  },
  {
    slug: "what-is-aff-course",
    title: "What is an AFF Course? Your Complete Guide to Learning Solo Skydiving",
    image: "/images/blog/aff-course.webp",
    alt: "An AFF student in a green rig held by two instructors in freefall, high above fields under a blue sky",
    width: 1920,
    height: 1080,
  },
  {
    slug: "skydiving-nepal-pokhara",
    title: "Skydiving in Nepal: Complete Guide to Pokhara",
    image: "/images/blog/nepal-pokhara.webp",
    alt: "A tandem pair in freefall with the snow-capped Annapurna range behind",
    width: 2400,
    height: 1350,
  },
];

export function BlogSection() {
  return (
    <section className="wrap block stories-block" aria-labelledby="blogTitle">
      <div className="block-head">
        <div>
          <p className="label">From the blog</p>
          <h2 className="h2" id="blogTitle">
            Read before you jump
          </h2>
        </div>
      </div>

      <ul className="stories">
        {BLOG_POSTS.map((post) => (
          <li key={post.slug} className="story">
            <ExternalLink className="story-link" href={`${SITE_URL}/blog/${post.slug}`}>
              <div className="story-img">
                <Image
                  src={post.image}
                  alt={post.alt}
                  width={post.width}
                  height={post.height}
                  sizes="(max-width: 600px) 72vw, (max-width: 960px) 40vw, 400px"
                />
              </div>
              <h3>{post.title}</h3>
            </ExternalLink>
          </li>
        ))}
      </ul>
    </section>
  );
}

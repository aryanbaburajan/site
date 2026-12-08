"use client";

import NextImage from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const projectArtwork: Record<string, string | string[]> = {
  "Frappe": "frappe.png",
  "DirectShare": "directshare.png",
  "SerenityOS": "serenityos.png",
  PlanetLog: ["planetlog-travel-map.png", "planetlog-1.avif", "planetlog-2.avif"],
  EngDraw: ["engdraw-parallel-lines.png", "engdraw-guided.jpg", "engdraw-projection.jpg"],
  "Ducktape Game Engine": "ducktape.png",
  "Stranger Things VR": ["stranger-things-vr-1.png", "stranger-things-vr-2.png"],
  "X Embed": "x-embed.png",
  Quaviz: "quaviz.png",
  Mirage: ["carousel-1.png", "carousel-2.png", "carousel-3.png"],
  "Hotfix Chrome Extension": "hotfix.png",
  DotPFP: "dotpfp.png",
  "KEAM Mark Calculator": "keam.png",
  Emotify: "emotify-screenshot.png",
  Hearsay: "hearsay.png",
  "Duck Duck Golf": "duck-duck-golf.png",
  "Chaos Car Destruction": "chaos.png",
  VROOM: "vroom.png",
  Woosh: "woosh.png",
  Hectagon: "hectagon.png",
};

const projectVideos: Record<string, string> = {
  "Duck Duck Golf": "-pwasVRy_S4",
  "Chaos Car Destruction": "EP4g8ac5Gr8",
  VROOM: "v-3UdxiB3Po",
  Woosh: "cnUyM_Yd3eU",
  Hectagon: "gq4eanOmR70",
};

function ProjectVideo({ id, title }: { id: string; title: string }) {
  const [started, setStarted] = useState(false);
  const player = useRef<HTMLIFrameElement>(null);

  return (
    <span className="project-video">
      <iframe ref={player} src={`https://www.youtube-nocookie.com/embed/${id}?enablejsapi=1`} title={title} loading="eager" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
      {!started && <button type="button" className="project-video-cover" aria-label={`Play ${title}`} onClick={() => {
        setStarted(true);
        player.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func: "playVideo", args: [] }), "https://www.youtube-nocookie.com");
      }}>
        <img src={`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`} alt="" onLoad={(event) => { if (event.currentTarget.naturalWidth <= 120 && event.currentTarget.src.includes("maxresdefault")) event.currentTarget.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; }} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; }} />
        <span aria-hidden="true">▶</span>
      </button>}
    </span>
  );
}

function ImageViewer({ name, images, initialImage, origin, onClose }: { name: string; images: string[]; initialImage: number; origin: DOMRect; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [activeImage, setActiveImage] = useState(initialImage);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const element = dialog.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (!element?.open) element?.showModal();
    return () => { document.body.style.overflow = previousOverflow; };
  }, []);

  async function dismiss() {
    const element = dialog.current;
    if (!element || element.dataset.closing) return;
    element.dataset.closing = "true";
    const photo = element.querySelector<HTMLImageElement>(".viewer-photo");
    if (photo && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const target = photo.getBoundingClientRect();
      if (target.width && target.height) {
        const x = origin.left + origin.width / 2 - target.left - target.width / 2;
        const y = origin.top + origin.height / 2 - target.top - target.height / 2;
        photo.animate([
          { transform: "translate(0, 0) scale(1, 1)" },
          { transform: `translate(${x}px, ${y}px) scale(${origin.width / target.width}, ${origin.height / target.height})` },
        ], { duration: 160, easing: "ease-in", fill: "forwards" });
      }
    }
    await Promise.allSettled(element.getAnimations({ subtree: true }).map((animation) => animation.finished));
    element.close();
    onClose();
  }

  function navigate(direction: number) {
    setActiveImage((current) => (current + direction + images.length) % images.length);
  }

  return createPortal(
    <dialog ref={dialog} className={`image-viewer${images.length > 1 ? " image-viewer-carousel" : ""}`} aria-label={`${name} image viewer`} onCancel={(event) => { event.preventDefault(); void dismiss(); }}
      onClick={(event) => { if (event.target === event.currentTarget) void dismiss(); }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" && images.length > 1) navigate(-1);
        if (event.key === "ArrowRight" && images.length > 1) navigate(1);
      }}>
      <img key={activeImage} className="viewer-photo"
        src={`/projects/${images[activeImage]}`}
        alt={`${name} artwork ${activeImage + 1} of ${images.length}`}
        draggable={false}
        onLoad={(event) => {
          if (hasAnimated.current || activeImage !== initialImage) return;
          hasAnimated.current = true;
          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
          const photo = event.currentTarget;
          const target = photo.getBoundingClientRect();
          if (!target.width || !target.height) return;
          const x = origin.left + origin.width / 2 - target.left - target.width / 2;
          const y = origin.top + origin.height / 2 - target.top - target.height / 2;
          photo.animate([
            { transform: `translate(${x}px, ${y}px) scale(${origin.width / target.width}, ${origin.height / target.height})` },
            { transform: "translate(0, 0) scale(1, 1)" },
          ], { duration: 280, easing: "ease-out" });
        }}
      />
      {images.length > 1 && <>
        <button type="button" className="viewer-prev" onClick={() => navigate(-1)} aria-label="Previous image">←</button>
        <button type="button" className="viewer-next" onClick={() => navigate(1)} aria-label="Next image">→</button>
      </>}
    </dialog>, document.body
  );
}

function ProjectBanner({ name, href }: { name: string; href: string }) {
  const artwork = projectArtwork[name];
  const images = artwork ? (Array.isArray(artwork) ? artwork : [artwork]) : [];
  const bannerImage = name === "Mirage" ? 1 : 0;
  const crop = name === "KEAM Mark Calculator" ? " project-artwork-crop-center" : "";
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerOrigin, setViewerOrigin] = useState<DOMRect | null>(null);

  if (projectVideos[name]) {
    return <ProjectVideo id={projectVideos[name]} title={`${name} video`} />;
  }

  if (images.length > 0) {
    return (
      <span className="project-gallery">
        <button type="button" className="project-image-button" onClick={(event) => { setViewerOrigin(event.currentTarget.getBoundingClientRect()); setViewerOpen(true); }} aria-label={`Open ${name} image viewer${images.length > 1 ? `, ${images.length} images` : ""}`}>
          <span className={`project-artwork-frame${crop}`}>
            <img className="project-artwork" src={`/projects/${images[bannerImage]}`} alt={`${name} artwork`} loading="eager" />
          </span>
          {images.length > 1 && <span className="project-image-dots" aria-hidden="true">{images.map((image) => <span key={image} />)}</span>}
        </button>
        {viewerOpen && viewerOrigin && <ImageViewer name={name} images={images} initialImage={bannerImage} origin={viewerOrigin} onClose={() => setViewerOpen(false)} />}
      </span>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="project-banner" aria-label={`Visit ${name}`}>
      <span>{name}</span>
      <small>banner artwork</small>
    </a>
  );
}

export default function Home() {
  const [activeSection, setActiveSection] = useState(0);
  const sections = ["Highlights", "Products", "Games", "Archive"];

  useEffect(() => {
    Object.values(projectArtwork).flat().forEach((filename) => {
      const image = new Image();
      image.src = `/projects/${filename}`;
    });
  }, []);

  return (
    <main className="prose">
      <header className="site-banner"><h1>Aryan Baburajan</h1></header>
      <p>
        I&apos;m a 19-year-old graphics / systems programmer from Kerala, India,
        currently studying Computer Science at Christ College of Engineering
        (2025–2029). I have been programming since I was 9, with a deep passion
        for building complex systems from scratch and understanding their
        architecture
      </p>
      <div className="profile-links flex flex-wrap gap-x-4 gap-y-2">
        <a className="link-button" href="https://github.com/aryanbaburajan" target="_blank" rel="noopener noreferrer">
          Github <span aria-hidden="true">↗</span>
        </a>
        <a className="link-button" href="./aryanbaburajan.pdf" target="_blank" rel="noopener noreferrer">
          Resume <span aria-hidden="true">↗</span>
        </a>
        <a className="link-button" href="https://x.com/aryanbaburajan" target="_blank" rel="noopener noreferrer">
          X <span aria-hidden="true">↗</span>
        </a>
        <a className="link-button" href="https://linkedin.com/in/aryanbaburajan" target="_blank" rel="noopener noreferrer">
          Linkedin <span aria-hidden="true">↗</span>
        </a>
        <a className="link-button" href="https://aryanbaburajan.itch.io/" target="_blank" rel="noopener noreferrer">
          Itch.io <span aria-hidden="true">↗</span>
        </a>
      </div>

      <h3>What I&apos;m working on</h3>
      <ul>
        <li>Finding ways to solve people’s problems through software.</li>
      </ul>

      <nav
        aria-label="Project pages"
        className="section-nav"
        style={{ "--active-section": activeSection } as React.CSSProperties}
      >
        <span className="section-nav-indicator" aria-hidden="true" />
        {sections.map((section, index) => (
          <button
            key={section}
            type="button"
            aria-current={activeSection === index ? "page" : undefined}
            onClick={() => setActiveSection(index)}
          >
            {section}
          </button>
        ))}
      </nav>



      <section className="paged-section" hidden={activeSection !== 0}><h3 id="highlights" className="section-heading">Highlights</h3>
      <ul>
        <li>
          <div className="flex flex-col sm:block">
            <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
              <a className="link-button" href="https://frappe.io" target="_blank" rel="noopener noreferrer">website</a>
            </span>
            <span className="order-1 block">
              <b>Intern @ Frappe</b>: Built a proof-of-concept Gunicorn worker
              using Python 3.14 subinterpreters for enabling true parallel
              execution beyond the GIL.
              <ProjectBanner name="Frappe" href="https://frappe.io" />
            </span>
          </div>
        </li>
        
        <li>
          <div className="flex flex-col sm:block">
            <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
              <a className="link-button" href="https://www.youtube.com/watch?v=OPWtP6mBRm0" target="_blank" rel="noopener noreferrer">youtube</a><a className="link-button" href="https://github.com/aryanbaburajan/ducktape" target="_blank" rel="noopener noreferrer">github</a>
            </span>
            <span className="order-1 block">              <b>Ducktape Game Engine</b>: 3D game engine written in C++ using
              OpenGL, EnTT, and Dear ImGui. Features rendering system, scene
              serialization, editor tooling, and native C++ DLL scripting.
              Built a community and hosted multiple hackathons around it.
            
              <ProjectBanner name="Ducktape Game Engine" href="https://www.youtube.com/watch?v=OPWtP6mBRm0" /></span>
          </div>
        </li>
        <li>
          <div className="flex flex-col sm:block">
            <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
              <a className="link-button" href="https://github.com/SerenityOS/serenity/pulls?q=is%3Apr+author%3Aaryanbaburajan" target="_blank" rel="noopener noreferrer">
                github
              </a>
            </span>
            <span className="order-1 block">
              <b>Contributed to SerenityOS</b>: Improving support for Unicode
              character encoding from ASCII and porting various native
              applications to their new GUI markup language.
              <ProjectBanner name="SerenityOS" href="https://github.com/SerenityOS/serenity/pulls?q=is%3Apr+author%3Aaryanbaburajan" />
            </span>
          </div>
        </li>
        <li>
          <div className="flex flex-col sm:block">
            <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
              <a className="link-button" href="https://planetlog.app/" target="_blank" rel="noopener noreferrer">website</a>
              <a className="link-button" href="https://www.producthunt.com/posts/planetlog" target="_blank" rel="noopener noreferrer">product hunt</a>
            </span>
            <span className="order-1 block">
              <b>PlanetLog</b>: A personal scratch map that fills in as you mark the
              places you’ve visited. Share your travel map with a link or embed
              it on your website.
              <ProjectBanner name="PlanetLog" href="https://planetlog.app/" />
            </span>
          </div>
        </li>
        <li>
          <b>Game Development Workshop Mentor</b>: Mentored 100+ students through
          introductory Three.js and Unity game development workshops.
        </li>
      

        <li>
          <div className="flex flex-col sm:block">
            <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
              <a className="link-button" href="https://www.youtube.com/watch?v=m9-Aq3A2LyY" target="_blank" rel="noopener noreferrer">youtube</a>
            </span>
            <span className="order-1 block">
              <b>Delivered a talk at KochiFOSS</b>: to a 100+ member college
              audience as the youngest student there from highschool sharing my
              experience in building a game engine from scratch.
              <ProjectVideo id="m9-Aq3A2LyY" title="KochiFOSS talk" />
            </span>
          </div>
        </li>

        <li>
          <b>Achievements</b>:
          <span className="grid grid-cols-[1.5rem_1fr] gap-x-2 gap-y-1">
            <NextImage className="m-0! size-6 rounded bg-neutral-100 p-0.5 object-contain" src="/achievements/yc.png" alt="" width={24} height={24} />
            <span><b>YC Startup School India</b> – Attendee</span>
            <NextImage className="m-0! size-6 object-contain" src="/achievements/codex.svg" alt="" width={24} height={24} />
            <span><b>Codex Community Game Jam: Kochi</b> – 2nd Place</span>
            <NextImage className="m-0! size-6 object-contain" src="/achievements/gdg.svg" alt="" width={24} height={24} />
            <span><b>Google Developer Groups Physical AI Hackathon</b> – 1st Place</span>
          </span>
        </li>
      </ul></section>

      <section className="paged-section" hidden={activeSection !== 1}><h3 id="products" className="section-heading">Products</h3>
      <ul>
        <li>
          <div className="flex flex-col sm:block">
            <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
              <a className="link-button" href="https://engdraw.vercel.app/" target="_blank" rel="noopener noreferrer">website</a>
              <a className="link-button" href="https://github.com/aryanbaburajan/engdraw" target="_blank" rel="noopener noreferrer">github</a>
            </span>
            <span className="order-1 block">
              <b>EngDraw</b>: Interactive tool for learning engineering drawing.
              <ProjectBanner name="EngDraw" href="https://engdraw.vercel.app/" />
            </span>
          </div>
        </li>
        <li>
          <div className="flex flex-col sm:block">
            <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
              <a className="link-button" href="https://x-embed.vercel.app" target="_blank" rel="noopener noreferrer">website</a> <a className="link-button" href="https://github.com/aryanbaburajan/x-embed" target="_blank" rel="noopener noreferrer">github</a>
            </span>
            <span className="order-1 block">
              <b>X Embed</b>: Twitter embed service that generates screenshots instead of meta embeds.
            
              <ProjectBanner name="X Embed" href="https://x-embed.vercel.app" /></span>
          </div>
        </li>
        <li>
          <div className="flex flex-col sm:block">
            <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
              <a className="link-button" href="https://quaviz.vercel.app" target="_blank" rel="noopener noreferrer">website</a> <a className="link-button" href="https://github.com/aryanbaburajan/quaviz" target="_blank" rel="noopener noreferrer">github</a>
            </span>
            <span className="order-1 block">
              <b>Quaviz</b>: 3D visualizer for comparing the scale of objects, animals, landmarks, and vehicles.
            
              <ProjectBanner name="Quaviz" href="https://quaviz.vercel.app" /></span>
          </div>
        </li>
        <li>
          <div className="flex flex-col sm:block">
            <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
              <a className="link-button" href="https://github.com/aryanbaburajan/hotfix" target="_blank" rel="noopener noreferrer">github</a>
            </span>
            <span className="order-1 block">              <b>Hotfix Chrome Extension</b>: Fixes quirks on the internet
            
              <ProjectBanner name="Hotfix Chrome Extension" href="https://github.com/aryanbaburajan/hotfix" /></span>
          </div>
        </li>
        <li>
          <div className="flex flex-col sm:block">
            <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
              <a className="link-button" href="https://aryanbaburajan.github.io/dotpfp" target="_blank" rel="noopener noreferrer">website</a> <a className="link-button" href="https://github.com/aryanbaburajan/dotpfp" target="_blank" rel="noopener noreferrer">github</a>
            </span>
            <span className="order-1 block">              <b>DotPFP</b>: Half-tone image generator

              <ProjectBanner name="DotPFP" href="https://aryanbaburajan.github.io/dotpfp" /></span>
          </div>
        </li>
      </ul></section>

      <section className="paged-section" hidden={activeSection !== 3}><h3 id="archive" className="section-heading">Archive</h3>
      <ul>
        <li>
          <div className="flex flex-col sm:block">
            <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
              <a className="link-button" href="https://github.com/aryanbaburajan/mirage" target="_blank" rel="noopener noreferrer">github</a>
            </span>
            <span className="order-1 block">              <b>Mirage</b>: A personalized version of ProductHunt.com that
              caters to the user’s interests with a user authenticated product
              dashboard and an email newsletter system to periodically send
              recommendations through cron jobs
            
              <ProjectBanner name="Mirage" href="https://github.com/aryanbaburajan/mirage" /></span>
          </div>
        </li>
        <li>
          <div className="flex flex-col sm:block">
            <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
              <a className="link-button" href="https://emotify.js.org" target="_blank" rel="noopener noreferrer">website</a> <a className="link-button" href="https://github.com/aryanbaburajan/emotify" target="_blank" rel="noopener noreferrer">github</a>
            </span>
            <span className="order-1 block">              <b>Emotify</b>: JavaScript library for custom website emotes
            
              <ProjectBanner name="Emotify" href="https://emotify.js.org" /></span>
          </div>
        </li>
        <li>
          <div className="flex flex-col sm:block">
            <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
              <a className="link-button" href="https://keam-mark-calculator.vercel.app" target="_blank" rel="noopener noreferrer">website</a> <a className="link-button" href="https://github.com/aryanbaburajan/keam-mark-calculator" target="_blank" rel="noopener noreferrer">
                github
              </a>
            </span>
            <span className="order-1 block">              <b>KEAM Mark Calculator</b>: Mark calculation for KEAM
            
              <ProjectBanner name="KEAM Mark Calculator" href="https://keam-mark-calculator.vercel.app" /></span>
          </div>
        </li>
        <li>
          <div className="flex flex-col sm:block">
            <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
              <a className="link-button" href="https://github.com/aryanbaburajan/directshare" target="_blank" rel="noopener noreferrer">github</a>
            </span>
            <span className="order-1 block">              <b>DirectShare</b>: File sharing service
            
              <ProjectBanner name="DirectShare" href="https://github.com/aryanbaburajan/directshare" /></span>
          </div>
        </li>
        <li>
          <div className="flex flex-col sm:block">
            <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
              <a className="link-button" href="https://github.com/aryanbaburajan/regina" target="_blank" rel="noopener noreferrer">github</a>
            </span>
            <span className="order-1 block">              <b>Regina</b>: Brainfuck Interpreter using regex operations
            
              </span>
          </div>
        </li>
        <li>
          <div className="flex flex-col sm:block">
            <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
              <a className="link-button" href="https://lifetree.netlify.app" target="_blank" rel="noopener noreferrer">website</a> <a className="link-button" href="https://github.com/aryanbaburajan/lifetree" target="_blank" rel="noopener noreferrer">github</a>
            </span>
            <span className="order-1 block">              <b>LifeTree</b>: Life events as Git branches
            
              </span>
          </div>
        </li>
      </ul></section>

      <section className="paged-section" hidden={activeSection !== 2}><h3 id="games" className="section-heading">Games</h3>
      <ul>
        <li>
          <div className="flex flex-col sm:block">
            <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
              <a className="link-button" href="https://github.com/aryanbaburajan/strangerthings-vr" target="_blank" rel="noopener noreferrer">
                github
              </a>
            </span>
            <span className="order-1 block">              <b>Stranger Things VR</b>: A Stranger Things-themed VR game set in one of the campus classrooms.
            
              <ProjectBanner name="Stranger Things VR" href="https://github.com/aryanbaburajan/strangerthings-vr" /></span>
          </div>
        </li>
        <li>
              <div className="flex flex-col sm:block">
                <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
                  <a className="link-button" href="https://aryanbaburajan.itch.io/duck-duck-golf" target="_blank" rel="noopener noreferrer">
                    itch.io
                  </a>
                </span>
                <span className="order-1 block">              <b>Duck Duck Golf</b>: Golf obstacle course
                
              <ProjectBanner name="Duck Duck Golf" href="https://aryanbaburajan.itch.io/duck-duck-golf" /></span>
              </div>
            </li>
        <li>
              <div className="flex flex-col sm:block">
                <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
                  <a className="link-button" href="https://aryanbaburajan.itch.io/vroom" target="_blank" rel="noopener noreferrer">itch.io</a>
                </span>
                <span className="order-1 block">              <b>VROOM</b>: Procedurally generated track arcade racer
                
              <ProjectBanner name="VROOM" href="https://aryanbaburajan.itch.io/vroom" /></span>
              </div>
            </li>
        <li>
              <div className="flex flex-col sm:block">
                <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
                  <a className="link-button" href="https://aryanbaburajan.itch.io/chaos-just-kinda-had-its-charm-ig" target="_blank" rel="noopener noreferrer">
                    itch.io
                  </a>
                </span>
                <span className="order-1 block">              <b>Chaos Car Destruction</b>: Physics-based destruction game
                
              <ProjectBanner name="Chaos Car Destruction" href="https://aryanbaburajan.itch.io/chaos-just-kinda-had-its-charm-ig" /></span>
              </div>
            </li>
        <li>
              <div className="flex flex-col sm:block">
                <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
                  <a className="link-button" href="https://aryanbaburajan.itch.io/woosh" target="_blank" rel="noopener noreferrer">itch.io</a>
                </span>
                <span className="order-1 block">              <b>Woosh</b>: Train railway sandbox
                
              <ProjectBanner name="Woosh" href="https://aryanbaburajan.itch.io/woosh" /></span>
              </div>
            </li>
<li>
              <div className="flex flex-col sm:block">
                <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
                  <a className="link-button" href="https://aryanbaburajan.itch.io/hearsay" target="_blank" rel="noopener noreferrer">itch.io</a>
                </span>
                <span className="order-1 block">              <b>Hearsay</b>: Interactive fiction: did you kill Tracy Stakes?
                
              <ProjectBanner name="Hearsay" href="https://aryanbaburajan.itch.io/hearsay" /></span>
              </div>
            </li>
        <li>
              <div className="flex flex-col sm:block">
                <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
                  <a className="link-button" href="https://aryanbaburajan.itch.io/hectagon" target="_blank" rel="noopener noreferrer">itch.io</a>
                </span>
                <span className="order-1 block">              <b>Hectagon</b>: Procedural Island Generator
                
              <ProjectBanner name="Hectagon" href="https://aryanbaburajan.itch.io/hectagon" /></span>
              </div>
            </li>
        <li>
          <div className="flex flex-col sm:block">
            <span className="project-links order-2 block text-sm mt-1 opacity-80 sm:order-none sm:float-right sm:text-base sm:mt-0 sm:mb-0 sm:opacity-100">
              <a className="link-button" href="https://aryanbaburajan.github.io/raylib-docs" target="_blank" rel="noopener noreferrer">website</a> <a className="link-button" href="https://github.com/aryanbaburajan/raylib-docs" target="_blank" rel="noopener noreferrer">github</a>
            </span>
            <span className="order-1 block">              <b>Raylib Docs</b>: A hosted, full API documentation reference for
              the Raylib game-programming library.
            
              </span>
          </div>
        </li>
      </ul></section>


      {activeSection !== sections.length - 1 && <div className="section-nav">
        <button
          type="button"
          onClick={() => {
            const nextSection = (activeSection + 1) % sections.length;
            const upperNav = document.querySelector(".section-nav");
            if (upperNav) {
              const top = upperNav.getBoundingClientRect().top + window.scrollY - 18;
              window.scrollTo({
                top,
                behavior: "smooth",
              });
              const updateLabelWhenArrived = () => {
                if (Math.abs(window.scrollY - top) < 2) {
                  setActiveSection(nextSection);
                  window.removeEventListener("scroll", updateLabelWhenArrived);
                }
              };
              window.addEventListener("scroll", updateLabelWhenArrived, { passive: true });
              window.setTimeout(() => {
                setActiveSection(nextSection);
                window.removeEventListener("scroll", updateLabelWhenArrived);
              }, 1500);
            } else {
              setActiveSection(nextSection);
            }
          }}
        >
          Next: {sections[activeSection + 1]}
        </button>
      </div>}

      <h3>Contact</h3>
      <ul>
        <li>
          Send me a DM on <a href="https://x.com/aryanbaburajan" target="_blank" rel="noopener noreferrer">X</a> or reach
          out via email at aryanbaburajan2007 at gmail dot com.
        </li>
      </ul>
    </main>
  );
}

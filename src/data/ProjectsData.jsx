const ecommerceSample = '/projects/shopify-store/cover.webp'
const ecommerceCustomSample = '/projects/nine-lives/cover.webp'
const archViz1 = '/projects/visualization/01.webp'
const archViz2 = '/projects/visualization/02.webp'
const archViz3 = '/projects/visualization/03.webp'
const archViz4 = '/projects/visualization/04.webp'
const archViz5 = '/projects/visualization/05.webp'
const archViz6 = '/projects/visualization/06.webp'
const archViz7 = '/projects/visualization/07.webp'
const archViz8 = '/projects/visualization/08.webp'
const archViz9 = '/projects/visualization/09.webp'
const archViz10 = '/projects/visualization/10.webp'
const figmaAnimation = 'https://drive.google.com/file/d/1KRrW8Bg9ccNf9I82qfNe2WUtX9wb9ffi/view?usp=sharing'
const figmaUiEcommerce = '/projects/ui-ux/prototype.webp'
const figmaNNLVS = '/projects/ui-ux/ninelives-prototype.webp'
const figmaPresentation = '/projects/ui-ux/virtual-editor-prototype.webp'
const figmaVS = '/projects/ui-ux/vs.webp'
const gamedevImage = '/projects/action-rpg/cover.webp'
const saasImage = '/projects/virtual-editor/cover.webp'
const bridgehubImage = '/projects/bridgehub/cover.webp'
const terraImage = '/projects/terra/cover.webp'
const craftbeeImage = '/projects/craftbee/cover.webp'
const craftbeeEditorImage = '/projects/craftbee/editor.webp'
const graphicArtist1 = '/projects/graphic-design/untitled.webp'
const graphicArtist2 = '/projects/graphic-design/design-02.webp'
const graphicArtist5 = '/projects/graphic-design/mindsole.webp'
const graphicArtist8 = '/projects/graphic-design/samurai.webp'
const graphicArtist9 = '/projects/graphic-design/skull.webp'
const graphicArtboard = '/projects/graphic-design/artboard.webp'
const graphicProduct = '/projects/graphic-design/product.webp'
const graphicProductThumb2 = '/projects/graphic-design/thumbnail.webp'
const graphicMockup = '/projects/graphic-design/mockup.webp'

// Project Data
const projectsData = {
  'craftbee': {
    id: 'craftbee',
    title: 'Craftbee',
    description: 'A browser app that designs modular kitchens, wardrobes, and furniture, then prices them and makes the cut list.',
    category: 'Modular Cabinetry · 3D Design · Quoting · Cut Lists',
    color: 'bg-purple-500/20',
    badgeColor: 'bg-fuchsia-500/20 text-fuchsia-300',
    client: 'Self-Initiated',
    duration: 'Live Project',
    tech: ['SolidJS', 'TypeScript', 'Three.js', 'C++', 'WebAssembly', 'Rust', 'Axum', 'PostgreSQL', 'Supabase'],
    icon: <svg className="w-5 h-5 text-fuchsia-300" viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="18" height="15" rx="1" strokeWidth={1.5}></rect><path strokeLinecap="round" strokeWidth={1.5} d="M12 3v15M5 21h14M10 9v2M14 9v2"></path></svg>,
    caseStudy: [
      {
        title: 'Overview',
        content: 'Craftbee designs modular cabinets and furniture in the browser: kitchens, wardrobes, walk-in closets, living rooms, and the rest of the house. A design goes through four steps: Room, Layout, Design, and Quote. The 3D model, drawings, quote, and cut list all come from the same design. It is made for cabinet makers, interior designers, showrooms, and contractors who design for a client, then price and build the job.'
      },
      {
        title: 'Room and Layout',
        content: 'The room is set up first, then the runs of cabinets.',
        bullets: [
          'Room size, doors, windows, columns, sloped ceilings, and slanted walls',
          'Water, drain, power, and gas points that the design builds around',
          'Ready-made layouts per wall: L, U, peninsula, galley, and island, or runs drawn by hand',
          'Appliances added by name, each with standard sizes, Auto, or a custom size'
        ]
      },
      {
        title: 'Design',
        content: 'New design places every cabinet, panel, and filler from the floor plan. Each New design gives a different arrangement, and designs can be kept to compare.',
        bullets: [
          'Base, wall, and tall units, corner cabinets, oven towers, and fridge talls',
          'Gola, J-pull, and bar handles, cover panels, fillers, plinths, worktops, and upstands',
          'Wall cabinets under a sloped ceiling are cut to the slope',
          'Sockets keep clear of the sink, the cooktop, windows, and tall units',
          'Colour templates and accent cabinets, with the carcass, doors, and panels coloured separately',
          'Move, copy, rotate, flip, push and pull, measure, and type exact sizes by hand',
          'Present mode shows the 3D view full screen to a client on a tablet or phone'
        ]
      },
      {
        title: 'Quote and Workshop',
        content: 'The quote is priced from the user\'s own price list, in their own currency.',
        bullets: [
          'Quote PDF with lines that can be left out, and the total of the lines kept',
          'Cut list and sheet layouts on 2440 × 1220 boards, from 18 mm boards with 9 mm backs',
          'Drawings and 3D files from the same design',
          'Projects can be shared with viewers or editors, and a share link opens a read-only view with no account',
          'A SketchUp extension moves designs between SketchUp and Craftbee in both directions'
        ]
      },
      {
        title: 'Tech Stack',
        content: 'The editor is a static site. Its API calls are forwarded to the Rust API, so the app and the API share one address.',
        bullets: [
          'Frontend: SolidJS, TypeScript, and Vite',
          '3D: Three.js on WebGL2',
          'Geometry: a C++ engine compiled to WebAssembly, with a multithreaded build when the page allows it',
          'API: Rust, with Axum and SQLx',
          'Database: PostgreSQL on Supabase, with row level security',
          'Auth: Google sign-in, plus email and password accounts',
          'Files: S3-compatible storage such as Cloudflare R2',
          'Deploy: Render, as a static site and a web service'
        ]
      }
    ],
    results: [
      'One design carries a room from an empty plan to a priced quote',
      'Generated kitchens, closets, and living rooms that can still be edited by hand',
      'Quote PDF, drawings, and a cut list for the workshop from the same model',
      'Live at craftbee-web.onrender.com'
    ],
    samples: [craftbeeImage, craftbeeEditorImage],
    liveUrl: 'https://craftbee-web.onrender.com/',
    githubUrl: null
  },
  'ecommerce': {
    id: 'ecommerce',
    title: 'Shopify E-commerce Store',
    description: 'End-to-end Shopify 2.0 development covering product design, custom templates, CMS, merchandising, and checkout.',
    category: 'Shopify 2.0 · End-to-End Development · Custom Templates · CMS',
    color: 'bg-purple-500/20',
    badgeColor: 'bg-fuchsia-500/20 text-fuchsia-300',
    client: 'Self-Initiated',
    duration: 'Self-Initiated Project',
    tech: ['Shopify 2.0', 'Liquid', 'Custom Templates', 'Shopify CMS', 'HTML5', 'CSS', 'JavaScript', 'Theme Sections'],
    icon: <svg className="w-5 h-5 text-fuchsia-300" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7v10a4 4 0 004 4h10"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 5a2 2 0 012 2v8"></path><circle cx="9" cy="9" r="2" strokeWidth={1.5}></circle><circle cx="9" cy="15" r="2" strokeWidth={1.5}></circle></svg>,
    caseStudy: [
      {
        title: 'Project Overview',
        content: 'End-to-end Shopify 2.0 development from store concept and product design through custom templates, CMS setup, merchandising, and checkout. I designed the store UI and built Liquid templates, Online Store 2.0 sections, and Shopify-native cart, product, and checkout flows.'
      },
      {
        title: 'Key Features',
        content: '',
        bullets: [
          'End-to-end Shopify store development from design to launch',
          'Custom Shopify 2.0 storefront and brand design',
          'Product design for listings, variants, and merchandising',
          'Custom Liquid templates for home, collection, product, and cart pages',
          'CMS-driven Online Store 2.0 sections and theme editor content',
          'Reusable custom sections and blocks for campaigns',
          'Shopify cart drawer and checkout integration',
          'Metafields for product details and structured content',
          'Responsive layout for desktop and mobile'
        ]
      },
      {
        title: 'Tech Stack',
        content: 'Shopify theme, template, and CMS stack for storefront design and store operations.',
        bullets: [
          'Platform: Shopify 2.0 / Online Store 2.0',
          'Templating: Liquid custom templates',
          'CMS: Shopify theme editor, sections, and metafields',
          'Frontend: HTML5, CSS, JavaScript',
          'Commerce: Shopify products, collections, cart, and checkout'
        ]
      },
      {
        title: 'Problem Statement',
        content: 'Template Shopify themes limited brand identity and merchandising control. The goal was a custom Shopify store that kept native commerce features while giving full control over design, product presentation, and shopping flow.'
      },
      {
        title: 'Solution Approach',
        content: 'An end-to-end Shopify build covering design, templates, CMS, and store operations.',
        bullets: [
          'Owned the storefront from concept through theme development and launch',
          'Designed a custom storefront and product presentation system',
          'Built custom Liquid templates for home, collection, product, and cart pages',
          'Set up CMS-managed sections so store content can be updated without code',
          'Used Shopify checkout, payments, and order handling instead of a custom server'
        ]
      },
      {
        title: 'Design & Technical Challenges',
        content: '',
        bullets: [
          'Challenge: Custom UI without breaking Shopify cart and checkout',
          'Solution: Built theme components on Shopify 2.0 sections and native cart APIs',
          'Challenge: Flexible product content for clothing variants',
          'Solution: Used metafields and variant options for size, color, and product details'
        ]
      },
      {
        title: 'Key Outcomes',
        content: 'Results from the Shopify storefront build.',
        bullets: [
          'End-to-end Shopify store development from design to launch',
          'Custom Shopify 2.0 theme with product design and brand layout',
          'Custom templates for key store pages',
          'CMS-ready sections for merchandising and content updates',
          'Native cart, checkout, and order handling'
        ]
      }
    ],
    results: [
      'End-to-end Shopify store development from design to launch',
      'Custom Shopify 2.0 theme with product design and brand layout',
      'Custom templates for home, collection, product, and cart pages',
      'CMS-managed sections for ongoing content updates',
      'Native cart, checkout, and order handling'
    ],
    samples: [ecommerceSample],
    liveUrl: 'https://3citiesdesign.net/',
    githubUrl: null
  },
  'ecommerce-custom': {
    id: 'ecommerce-custom',
    title: 'Nine Lives',
    description: 'Ecommerce site for the Nine Lives clothing line, with a React catalog, a signed-in cart, and Google accounts stored in Postgres.',
    category: 'Full-Stack Development · Ecommerce',
    color: 'bg-purple-500/20',
    badgeColor: 'bg-fuchsia-500/20 text-fuchsia-300',
    client: 'Self-Initiated',
    duration: 'Self-Initiated Project',
    tech: ['React', 'Vite', 'Tailwind CSS', 'Node.js', 'Express', 'PostgreSQL', 'Google Sign-In'],
    icon: <svg className="w-5 h-5 text-fuchsia-300" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7v10a4 4 0 004 4h10"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 5a2 2 0 012 2v8"></path><circle cx="9" cy="9" r="2" strokeWidth={1.5}></circle><circle cx="9" cy="15" r="2" strokeWidth={1.5}></circle></svg>,
    caseStudy: [
      {
        title: 'Overview',
        content: 'Nine Lives is a custom ecommerce site for the clothing line. The live site is a React catalog, and Express serves the app plus the account and cart API. Shoppers browse pieces, pick a size, and check out only after signing in with Google.'
      },
      {
        title: 'Catalog',
        content: 'The shop covers the pages a clothing brand needs before a sale.',
        bullets: [
          'Home, catalog, and product pages for the Nine Lives line',
          'Size and quantity selection on each product',
          'Cart with add and remove for the signed-in shopper',
          'Checkout that confirms the order for that account',
          'Account page with name, email, and role',
          'Brand pages for the vibe, FAQ, and terms'
        ]
      },
      {
        title: 'Tech Stack',
        content: 'The client and API are separate apps in one repo, and the API is what the browser calls.',
        bullets: [
          'Frontend: React, Vite, Tailwind CSS, and React Router',
          'Backend: Node.js and Express',
          'Database: PostgreSQL for users and client or admin roles',
          'Auth: Google sign-in, verified on the server, then a JWT for later requests',
          'Deploy: the site is live on OnRender, with Docker Compose for the API and Postgres'
        ]
      },
      {
        title: 'Accounts and Cart',
        content: 'Sign-in is Google only. The server checks the Google token, stores the account in Postgres, and returns a short-lived JWT. Cart routes require that token. Each signed-in shopper has their own cart, with size and quantity, so the catalog can stay public while the cart stays private.'
      }
    ],
    results: [
      'Shipped Nine Lives as a React and Express ecommerce site',
      'Google sign-in with accounts and roles stored in PostgreSQL',
      'Signed-in cart with size and quantity, plus a checkout step',
      'Live at nnlvsstore.onrender.com'
    ],
    samples: [ecommerceCustomSample],
    liveUrl: 'https://nnlvsstore.onrender.com/',
    githubUrl: 'https://github.com/jaycreative/ecommerce-platform'
  },
  '3d-visualization': {
    id: '3d-visualization',
    title: '3D Visualization',
    description: 'Photorealistic 3D visualizations and interior design presentations for residential and commercial spaces.',
    category: 'Interior Design · Architectural Visualization',
    color: 'bg-purple-500/20',
    badgeColor: 'bg-fuchsia-500/20 text-fuchsia-300',
    client: 'Architect Studio',
    duration: '2 months',
    tech: ['Blender', 'Unreal Engine', 'AutoCAD', 'V-Ray', 'Adobe Photoshop', 'Adobe Illustrator'],
    icon: <svg className="w-5 h-5 text-fuchsia-300" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="7.5 4.27 16.5 9.73" strokeWidth={1.5}></polyline><line x1="2.0" y1="11.1" x2="22" y2="11.1" strokeWidth={1.5}></line></svg>,
    caseStudy: [
      {
        title: 'Overview',
        content: 'I provide end-to-end interior design and 3D visualization, helping clients understand how a space will look, feel, and function before construction begins.'
      },
      {
        title: 'Services Provided',
        content: '',
        bullets: [
          'Interior design concept development',
          'Space planning and layout optimization',
          '3D modeling for interior and exterior spaces',
          'Photorealistic rendering for presentations and marketing',
          'Material, furniture, and lighting selection',
          'Design visualization based on real construction constraints'
        ]
      },
      {
        title: 'Tech Stack',
        content: '',
        bullets: [
          'Blender – 3D modeling and scene setup',
          'Unreal Engine – real-time visualization and walkthroughs',
          'AutoCAD – technical drawings and accurate plans',
          'V-Ray – photorealistic lighting and rendering',
          'Adobe Photoshop / Illustrator – post-processing, layout, and graphic assets'
        ]
      },
      {
        title: 'Client Challenge',
        content: 'An architecture firm needed clear, realistic visualizations and interior concepts so clients could understand proposed designs before construction and approvals.'
      },
      {
        title: 'Design & Technical Implementation',
        content: 'I developed a complete interior design and 3D visualization pipeline, starting from architectural plans and ending with photorealistic, client-ready presentations.',
        bullets: [
          'Created detailed 3D models based on AutoCAD drawings',
          'Designed practical interior layouts with correct proportions and circulation',
          'Developed realistic materials and textures matching real-world finishes',
          'Built advanced lighting setups to simulate natural and artificial light',
          'Produced photorealistic interior and exterior renders',
          'Applied post-processing to enhance realism, mood, and clarity'
        ]
      },
      {
        title: 'Workflow Optimization',
        content: 'To improve efficiency and consistency, I: Built reusable material libraries and lighting presets, created modular furniture and asset templates, and standardized scene setup, render settings, and presentation layouts. This reduced production time by approximately 60% on similar projects while maintaining high visual and design quality.'
      }
    ],
    results: [
      'Delivered 15+ high-quality interior and exterior visualizations',
      'Improved client understanding of design intent and spatial layout',
      'Faster approvals due to clearer, more realistic presentations',
      'Established a repeatable design and visualization workflow for future projects'
    ],
    samples: [archViz1, archViz2, archViz3, archViz4, archViz5, archViz6, archViz7, archViz8, archViz9, archViz10],
    liveUrl: null,
    githubUrl: null
  },
  'graphic-product-design': {
    id: 'graphic-product-design',
    title: 'Graphic Design / Product Design',
    description: 'Graphic design and product design for branding, apparel, packaging, and presentation-ready visuals.',
    category: 'Graphic Design / Product Design',
    color: 'bg-purple-500/20',
    badgeColor: 'bg-fuchsia-500/20 text-fuchsia-300',
    client: 'Various Clients',
    duration: 'Ongoing Projects',
    tech: ['Adobe Photoshop', 'Adobe Illustrator', 'Figma', 'Blender'],
    icon: <svg className="w-5 h-5 text-fuchsia-300" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 19l7-7 3 3-7 7-3-3z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"></path><circle cx="11" cy="11" r="2" strokeWidth={1.5}></circle></svg>,
    caseStudy: [
      {
        title: 'Overview',
        content: 'I create brand visuals, apparel graphics, product concepts, and presentations that are clear, consistent, and ready for print, digital, or launch.'
      },
      {
        title: 'Services Provided',
        content: '',
        bullets: [
          'Brand and visual identity design',
          'Poster, apparel, and campaign graphics',
          'Product design concepts and form studies',
          'Packaging visuals and product hero shots',
          '3D product modeling, materials, and presentation'
        ]
      },
      {
        title: 'Tech Stack',
        content: '',
        bullets: [
          'Adobe Photoshop – retouching, mockups, and campaign art',
          'Adobe Illustrator – vector graphics, logos, packaging, and print assets',
          'Figma – layout exploration and design systems',
          'Blender – product modeling and presentation renders'
        ]
      },
      {
        title: 'Client Challenge',
        content: 'Clients needed brand-ready graphic assets and product visuals that communicated identity, form, and material across print, apparel, digital, and pre-launch presentations.'
      },
      {
        title: 'Design & Technical Implementation',
        content: 'I built a graphic and product design workflow from concept through production-ready and presentation-ready assets.',
        bullets: [
          'Developed graphic systems for brand, apparel, and campaign use',
          'Created product form, packaging, and surface-detail studies',
          'Rendered product hero shots with accurate materials and lighting',
          'Prepared print-ready and digital artwork for production'
        ]
      },
      {
        title: 'Workflow Optimization',
        content: 'Reusable mockup templates, lighting setups, and graphic layouts reduced turnaround time while keeping brand and product presentation consistent.'
      }
    ],
    results: [
      'Delivered graphic and product design assets for branding, marketing, and launch',
      'Stronger visual identity across print, apparel, and digital use',
      'Product concepts presented with clear form, materials, and hero shots',
      'Faster production handoff through organized artwork and mockups'
    ],
    samples: [graphicArtist8, graphicArtist9, graphicArtist1, graphicArtist2, graphicArtist5, graphicProduct, graphicMockup, graphicArtboard, graphicProductThumb2],
    liveUrl: null,
    githubUrl: null
  },
  'ai-agent-automation': {
    id: 'ai-agent-automation',
    title: 'Relay',
    description: 'A visual workflow builder for AI agents. Workflows start from a click or a webhook, and tools connect through MCP.',
    category: 'AI Automation · Workflows',
    color: 'bg-purple-500/20',
    badgeColor: 'bg-fuchsia-500/20 text-fuchsia-300',
    client: 'Self-Initiated',
    duration: 'Ongoing Project',
    tech: ['React', 'TypeScript', 'Express', 'PostgreSQL', 'Redis', 'BullMQ', 'MCP', 'OpenAI', 'Playwright'],
    icon: <svg className="w-5 h-5 text-fuchsia-300" viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="8" width="6" height="6" rx="1" strokeWidth={1.5}></rect><rect x="15" y="4" width="6" height="6" rx="1" strokeWidth={1.5}></rect><rect x="15" y="14" width="6" height="6" rx="1" strokeWidth={1.5}></rect><path d="M9 11h3M12 7v8" strokeWidth={1.5} strokeLinecap="round"></path></svg>,
    caseStudy: [
      {
        title: 'Overview',
        content: 'Relay is a visual workflow builder. A workflow is a graph of nodes on a canvas, and the connections between nodes define the run. A workflow starts from a click or an incoming webhook. Tools such as email, Slack, and HubSpot connect through MCP servers. The model key stays on the server.'
      },
      {
        title: 'Canvas',
        content: 'The editor is a canvas with a node library grouped into Flow, Logic, AI, Tools, and Storage.',
        bullets: [
          'Flow nodes for a manual start, a webhook, an error path, chat, input, conditions, switch, loop, delay, approval, and output',
          'Logic nodes for math, text formatting, HTML-to-JSON cleanup, and run variables',
          'An agent node with a model node and tool nodes connected to it',
          'Tool nodes for the browser, page research, page extraction, HTTP requests, MCP tools, email, Slack, HubSpot, and knowledge search',
          'Storage nodes for CSV export and Postgres rows',
          'An editor assistant that suggests the next node from the open graph'
        ]
      },
      {
        title: 'Intelligent Inbox',
        content: 'The main example workflow triages support email from start to finish.',
        bullets: [
          'A webhook receives a new support email',
          'A code step turns the HTML into clean JSON with the sender, subject, and text',
          'A triage agent on GPT-4.1 mini searches saved knowledge, then returns the intent, sentiment, a confidence score, and a draft reply',
          'A confidence gate sends replies at 0.85 or higher by email, hands low-confidence emails to a person in Slack, and archives spam in HubSpot',
          'Any failed step routes to a notify-on-failure path'
        ]
      },
      {
        title: 'Runs',
        content: 'Clicking Run validates the graph, queues the job, and lets the worker execute nodes in dependency order.',
        bullets: [
          'Outputs pass from each node to the nodes connected after it',
          'Conditions and switches choose a branch',
          'An approval node pauses until a person continues the run',
          'Browser work uses Playwright in the worker, not in the page request',
          'Run history is kept per workflow. Stop on the canvas cancels a run that is already going'
        ]
      },
      {
        title: 'MCP Tools',
        content: 'Relay does not store account credentials. Outside tools run through MCP servers.',
        bullets: [
          'Each account adds MCP servers by URL and lists the tools each server offers',
          'An MCP node calls a chosen tool with inputs from the run',
          'Email, Slack, HubSpot, and custom app actions run through a connected MCP server',
          'The model key lives only on the server'
        ]
      },
      {
        title: 'Tech Stack',
        content: 'The site, API, and worker are one TypeScript repo.',
        bullets: [
          'Frontend: React, Vite, TypeScript, and Tailwind CSS',
          'API: Express, with Socket.IO for run updates',
          'Data: PostgreSQL, with pgvector for knowledge search',
          'Jobs: Redis and BullMQ',
          'AI: OpenAI, called from the server',
          'Tools: MCP servers over HTTP',
          'Browser: Playwright and Chromium'
        ]
      }
    ],
    results: [
      'A canvas where an AI workflow is a graph of connected nodes',
      'A support inbox workflow that answers, hands off, or archives each email based on confidence',
      'Outside tools connected through MCP, with no account credentials stored in Relay'
    ],
    samples: ['/projects/relay/cover.webp'],
    liveUrl: null,
    githubUrl: null
  },
  'ui-ux': {
    id: 'ui-ux',
    title: 'UI UX Design',
    description: 'Creative UI/UX projects showcasing user interface design, interaction design, and digital product solutions.',
    category: 'UI/UX Design',
    color: 'bg-purple-500/20',
    badgeColor: 'bg-fuchsia-500/20 text-fuchsia-300',
    client: 'Various Clients',
    duration: 'Ongoing Projects',
    tech: ['Figma'],
    icon: <svg className="w-5 h-5 text-fuchsia-300" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10" strokeWidth={1.5}></circle><circle cx="12" cy="12" r="6" strokeWidth={1.5}></circle><circle cx="12" cy="12" r="2" strokeWidth={1.5}></circle></svg>,
    caseStudy: [
      {
        title: 'Design Overview',
        content: 'I provide comprehensive UI/UX design services that transform ideas into intuitive, user-friendly digital experiences. My work focuses on creating interfaces that are visually appealing, functional, and optimized for usability.'
      },
      {
        title: 'Services Offered',
        content: 'Complete UI/UX design solutions across digital platforms:',
        bullets: [
          'Complete UI/UX design solutions across digital platforms:',
          'User interface (UI) design',
          'Interaction and experience design',
          'Prototyping and wireframing',
          'Usability testing and iterations',
          'Design system creation'
        ]
      },
      {
        title: 'Design Process',
        content: 'A systematic approach to designing digital products that meet client goals and provide seamless user experiences:',
        bullets: [
          'A systematic approach to designing digital products that meet client goals and provide seamless user experiences:',
          'Research and user analysis',
          'Mood board and concept development',
          'Wireframing and prototyping in Figma',
          'Visual design and interface refinement',
          'Client feedback and iterations',
          'Handoff and documentation'
        ]
      },
      {
        title: 'Technical Skills',
        content: 'Proficiency with Figma and digital design best practices:',
        bullets: [
          'Proficiency with Figma and digital design best practices:',
          'Figma for UI/UX design and collaborative workflow',
          'Wireframing, prototyping, and interactive components',
          'Design system creation and management',
          'Responsive and adaptive design',
          'Handoff to developers with Figma specifications'
        ]
      },
      {
        title: 'Client Challenge',
        content: 'The client needed an intuitive and visually appealing digital product that enhanced usability and engagement while reflecting their brand identity.'
      },
      {
        title: 'Creative Approach',
        content: '',
        bullets: [
          'Conducted user research and competitor analysis',
          'Developed wireframes and interactive prototypes',
          'Created a cohesive UI with consistent typography, color, and layout',
          'Designed a responsive interface optimized for multiple devices',
          'Iterated based on usability testing and client feedback'
        ]
      }
    ],
    results: [
      'Delivered user-centric UI/UX solutions for 10+ clients',
      'Improved usability and engagement metrics for featured clients',
      'Established organized Figma design systems for consistent workflows',
      'Streamlined collaboration with developers via Figma handoff'
    ],
    samples: [figmaNNLVS, figmaAnimation, figmaUiEcommerce, figmaPresentation, figmaVS],
    liveUrl: null,
    githubUrl: null
  },
  'saas-platform': {
    id: 'saas-platform',
    title: 'Virtual Editor',
    description: 'A real estate photo editing workspace for client orders, editor revisions, and PayPal checkout.',
    category: 'Real Estate Editing · SaaS',
    color: 'bg-purple-500/20',
    badgeColor: 'bg-fuchsia-500/20 text-fuchsia-300',
    client: 'Self-Initiated',
    duration: 'Production-Ready SaaS Project',
    tech: ['React', 'Vite', 'Express', 'PostgreSQL', 'Supabase', 'PayPal', 'Socket.io', 'Redis'],
    icon: <svg className="w-5 h-5 text-fuchsia-300" viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect width="18" height="18" x="3" y="4" rx="2" ry="2" strokeWidth={1.5}></rect><line x1="16" x2="16" y1="2" y2="6" strokeWidth={1.5}></line><line x1="8" x2="8" y1="2" y2="6" strokeWidth={1.5}></line><line x1="3" x2="21" y1="10" y2="10" strokeWidth={1.5}></line><path d="M8 14h.01" strokeWidth={2}></path><path d="M12 14h.01" strokeWidth={2}></path><path d="M16 14h.01" strokeWidth={2}></path><path d="M8 18h.01" strokeWidth={2}></path><path d="M12 18h.01" strokeWidth={2}></path><path d="M16 18h.01" strokeWidth={2}></path></svg>,
    caseStudy: [
      {
        title: 'Overview',
        content: 'Virtual Editor is a photo editing workspace for real estate listings. A client picks a service, uploads files, and pays with PayPal. An editor works the order, handles revisions, and delivers the finals. Owner and admin tools cover the catalog, the team, payments, and activity.'
      },
      {
        title: 'Orders',
        content: 'An order moves through a fixed set of statuses, from pending and in progress to revision, review, and delivery.',
        bullets: [
          'A service catalog with industries, variants, options, and file categories',
          'Drafts that can be continued, then added to a cart',
          'PayPal checkout created on the server before the order is booked',
          'Originals, revision images, and final outputs in private storage',
          'A timer on active editor work, and a due window once an order is in revision',
          'Order chat, with live updates over Socket.IO'
        ]
      },
      {
        title: 'Roles',
        content: 'Each account opens the workspace that matches its role.',
        bullets: [
          'Clients place orders, follow status, and download delivery',
          'Editors work assigned orders, revisions, and resources',
          'Leaders manage editors and salaries',
          'Affiliates and management have their own dashboards',
          'Owner and admin cover users, services, transactions, quality check, catalog requests, and activity logs'
        ]
      },
      {
        title: 'Tech Stack',
        content: 'The browser talks to Express. Postgres and file storage stay on the server side.',
        bullets: [
          'Frontend: React, Vite, Tailwind CSS, and React Router',
          'API: Express, with Google sign-in and server-side sessions',
          'Data: PostgreSQL on Supabase, plus private buckets for uploads',
          'Payments: PayPal, created and confirmed on the server',
          'Live updates: Socket.IO, with Redis when more than one API process is running',
          'Images: Sharp for processing uploads',
          'Local run: Docker Compose for the app and API'
        ]
      }
    ],
    results: [
      'One workspace for real estate photo orders, revisions, and delivery',
      'PayPal checkout and private file storage handled on the server',
      'Separate dashboards for clients, editors, leaders, and admins'
    ],
    samples: [saasImage],
    liveUrl: 'https://virtual-editor-dsel.onrender.com/',
    githubUrl: null,
    videoUrl: 'https://drive.google.com/file/d/1esW-PrXno8xpOhAgaIc_tsoMrLbQD8Ye/view?usp=sharing'
  },
  'action-rpg': {
    id: 'action-rpg',
    title: 'Action RPG Game',
    description: 'Full 3D action RPG game built with Unreal Engine featuring immersive combat and storytelling.',
    category: 'Game Development',
    color: 'bg-purple-500/20',
    badgeColor: 'bg-fuchsia-500/20 text-fuchsia-300',
    client: 'Indie Game Studio',
    duration: '8 months',
    tech: ['Unreal Engine 5', 'C++', 'Blueprint'],
    icon: <svg className="w-5 h-5 text-fuchsia-300" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 18V12h6v6a6 6 0 0 1-12 0Z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18 12a6 6 0 1-5.5-3.5M9 12a6 6 0 1 5.5-3.5"></path></svg>,
    caseStudy: [
      {
        title: 'Game Vision',
        content: 'The studio wanted to create an immersive action RPG that combined modern gameplay mechanics with compelling storytelling and well-crafted combat systems.'
      },
      {
        title: 'Development Approach',
        content: 'I am developing this game in Unreal Engine 5, focusing on performance optimization and gameplay innovation. I also implement an AI system for NPCs.',
        bullets: [
          'Custom combat mechanics and skill systems',
          'Dynamic world generation and quest system',
          'Character customization and progression',
          'AI system for NPC behavior and encounters',
          'Performance optimization for cross-platform deployment'
        ]
      },
      {
        title: 'Technical Achievements',
        content: 'Successfully implemented complex gameplay systems while maintaining stable performance across multiple platforms.'
      }
    ],
    results: [
      'Completed a self-initiated 3D action RPG prototype in Unreal Engine 5',
      'Implemented combat, progression, quest, and NPC AI systems in C++ and Blueprint',
      'Optimized gameplay performance for a stable single-player experience'
    ],
    liveUrl: null,
    githubUrl: null,
    samples: [gamedevImage],
    videoUrl: 'https://drive.google.com/file/d/1JV07gceyZxg9YEmryIJA2s7oUIwGK76X/view?usp=sharing'
  },
  'bridgehub': {
    id: 'bridgehub',
    title: 'Bridgehub',
    description: 'An agency site and workspace for staff chat, client assignments, agent time tracking, and AI monitoring.',
    category: 'Agency CRM · Workspace · Time Tracking · AI Monitoring',
    color: 'bg-purple-500/20',
    badgeColor: 'bg-fuchsia-500/20 text-fuchsia-300',
    client: 'Self-Initiated',
    duration: 'Live Project',
    tech: ['React', 'Vite', 'Tailwind CSS', 'Express', 'PostgreSQL', 'S3', 'Electron', 'AI Monitoring'],
    icon: <svg className="w-5 h-5 text-fuchsia-300" viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="2" y="7" width="20" height="14" rx="2" strokeWidth={1.5}></rect><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"></path><path strokeLinecap="round" strokeWidth={1.5} d="M2 13h20"></path></svg>,
    caseStudy: [
      {
        title: 'Overview',
        content: 'Bridgehub is an agency site and the workspace behind it. Public pages cover the company, careers, jobs, courses, a forum, and contact. Owner, admin, agent, and client accounts open the workspace. A desktop tracker records agent time against the weekly schedule, and AI monitoring reviews the captured activity.'
      },
      {
        title: 'Workspace',
        content: 'Accounts, sessions, chat, and the agent lists are stored in Postgres. There is one owner, created on first boot.',
        bullets: [
          'Owner and admin create admins, agents, and clients. Public registration only creates a member, who stays on the public site',
          'Client threads are shared with the owner and admins. Agent threads are shared with admins. Admin threads go to the owner',
          'Assigning a client to one agent opens a private thread between that pair. Reassigning moves access to the new agent',
          'An agent keeps tasks, deliverables, requests, a calendar, deadlines, contacts, files, notes, and time entries',
          'Reports count open work, deliverables sent, and minutes logged. Activity records creates and completions'
        ]
      },
      {
        title: 'Time Tracker',
        content: 'Agents clock in from a desktop app. The API checks that time against the schedule set by the owner or an admin.',
        bullets: [
          'Clock in, break, and clock out',
          'Counted time pauses during a break',
          'Screenshots and focus reports are sent to the API',
          'Stored files can go to S3 when that bucket is configured'
        ]
      },
      {
        title: 'AI Monitoring',
        content: 'AI monitoring reads the screenshots and focus reports from the tracker and writes a short review for the owner and admins.',
        bullets: [
          'Each captured screen is checked on the server, not in the desktop app',
          'The review notes whether the work matches the assigned tasks',
          'Idle stretches and off-schedule time are called out next to the clock record',
          'Owner and admin accounts see the review on the agent day. Agents do not edit it'
        ]
      },
      {
        title: 'Tech Stack',
        content: 'The site proxies API calls. The browser never opens Postgres.',
        bullets: [
          'Frontend: React, Vite, and Tailwind CSS',
          'API: Express, with SQL migrations on boot',
          'Database: PostgreSQL, with bcrypt passwords and an httpOnly session cookie',
          'Files: S3-compatible object storage',
          'Desktop: Electron tracker for Windows',
          'AI: activity reviews run on the server from tracker screenshots and focus reports'
        ]
      }
    ],
    results: [
      'A public agency site and a role-based workspace in one product',
      'Staff chat and one assigned agent per client',
      'Desktop time tracking tied to the weekly schedule',
      'AI reviews of tracker activity for the owner and admins'
    ],
    samples: [bridgehubImage],
    liveUrl: 'https://bridgehub-global.com',
    githubUrl: null
  },
  'terra': {
    id: 'terra',
    title: 'Terra',
    description: 'A document and notes editor with a design canvas and a writing assistant.',
    category: 'Docs · Notes · Design · AI',
    color: 'bg-purple-500/20',
    badgeColor: 'bg-fuchsia-500/20 text-fuchsia-300',
    client: 'Self-Initiated',
    duration: 'Self-Initiated Project',
    tech: ['React', 'ProseMirror', 'Express', 'PostgreSQL', 'pgvector', 'OpenAI', 'PayPal'],
    icon: <svg className="w-5 h-5 text-fuchsia-300" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 20h9"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>,
    caseStudy: [
      {
        title: 'Overview',
        content: 'Terra is a document and notes editor. Documents use a paginated page. Notes use a dotted sheet. The same account can open a design canvas and a writing assistant that searches that user\'s saved writing.'
      },
      {
        title: 'Writing',
        content: 'Notes and documents are saved to Postgres for the signed-in account.',
        bullets: [
          'Notes with a pin and a word count',
          'Documents on A0 through A8 paper, with heading styles, built on ProseMirror',
          'Import for .docx, .md, .markdown, and .txt files up to 8 MB',
          'Export to .txt, .html, .pdf, or .docx, plus merge and print',
          'Free, Plus, and Pro plans. Plus is $8 a month and Pro is $16. Paid plans go through PayPal on the server',
          'The assistant is included on Plus and Pro. Admins are not limited by the plan caps'
        ]
      },
      {
        title: 'Design and Assistant',
        content: 'Design files and the assistant sit next to the writing, and both stay on the account.',
        bullets: [
          'A design canvas that can export PNG, JPEG, SVG, or PDF',
          'Blueprint canvases that can be saved and run',
          'The assistant calls GPT from the server. It searches the user\'s notes and documents with pgvector and can write into the open item after confirmation',
          'The API key never goes to the browser'
        ]
      },
      {
        title: 'Tech Stack',
        content: 'The site and API are one repo. Vite proxies API calls in development.',
        bullets: [
          'Frontend: React, Vite, and Tailwind CSS',
          'Editor: ProseMirror',
          'API: Express, with JWT sessions in cookies',
          'Database: PostgreSQL, including the vector extension for search',
          'AI: OpenAI chat and embeddings, called from the server',
          'Billing: PayPal subscriptions',
          'Files: S3 for design images'
        ]
      }
    ],
    results: [
      'Documents, notes, and design on one account',
      'A writing assistant that searches saved work and writes into the open item',
      'Free, Plus, and Pro plans, with PayPal handled on the server'
    ],
    samples: [terraImage],
    liveUrl: 'https://terra-tzoc.onrender.com/',
    githubUrl: null
  }
};

export const projectOrder = [
  'craftbee',
  'ecommerce',
  'ai-agent-automation',
  'saas-platform',
  'terra',
  '3d-visualization',
  'ui-ux',
  'bridgehub',
  'action-rpg',
  'graphic-product-design',
  'ecommerce-custom'
];

export default projectsData;


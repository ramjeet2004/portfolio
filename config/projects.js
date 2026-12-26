// status: "Completed", "In Progress", "Concept" or "Status to be confirmed". Add github / demo URLs when available.
window.CASES = [
{title:"Moodle Multi-Tenant Management System",status:"In Progress",tech:"PHP, Moodle, Iomad, MySQL",
desc:"Management of multiple organizations, users and learning environments on Moodle.",
features:["Tenant management","Organization administration","Roles and permissions","Tenant-specific configuration"],
problem:"Several organizations need to share one LMS without seeing each other's data.",objective:"Central administration with separation between tenants.",
architecture:"Moodle core, tenancy layer (Iomad), custom plugin, MySQL",integrations:"Iomad",
approach:"Model each organization as a tenant and check its scope alongside capabilities.",challenges:"Keeping every query and report limited to the right tenant.",
security:"Capability checks and tenant filtering on each request.",testing:"Sign in as users of two tenants and confirm neither can reach the other's records."},
{title:"Roshan Digital Library",status:"In Progress",tech:"PHP, MySQL, Razorpay, JavaScript, Bootstrap",
desc:"Digital library and paid study-space management platform.",
features:["Registration and login","Seat reservation","Memberships and coupons","Razorpay payments","QR ID cards and PDFs"],
problem:"Seats, memberships and payments are hard to track by hand.",objective:"Handle booking, payment and membership in one place.",
architecture:"Web frontend, PHP application, MySQL, Razorpay",integrations:"Razorpay, QR and PDF generation",
approach:"Create an order on the server, verify the payment signature, then activate the membership.",challenges:"Preventing double booking of a seat.",
security:"Password hashing, prepared statements, payment signature verification.",testing:"Test-mode payments, concurrent bookings and coupon limits."},
{title:"Moodle Event-Based REST API Integration",status:"Concept",tech:"PHP, Moodle Events API, REST, JSON",
desc:"Configurable transmission of LMS data to external systems when Moodle events occur.",
features:["Event selection","Configurable endpoints","Data mapping","Logging and error handling"],
problem:"External systems fall out of step with LMS activity.",objective:"Send mapped data reliably after selected events.",
architecture:"Moodle event, observer, queue, scheduled task, external API",integrations:"Any REST endpoint",
approach:"The observer only queues; a task sends, so users never wait on a remote server.",challenges:"Retries without duplicate records.",
security:"HTTPS, stored API token, minimal data in payloads.",testing:"Simulate success, timeouts and error responses."}
];

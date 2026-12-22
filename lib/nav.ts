// Single source of truth for the site's navigation, shared by the header
// and footer. The old GoDaddy site had five pages; this keeps the same map, plus
// the assembly-progress page.
export const primaryLinks = [
  { label: "About", href: "/about" },
  { label: "Involvement", href: "/involvement" },
  { label: "Progress", href: "/progress" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

// The one action we most want a visiting pastor or ministry leader to take.
export const startProject = { label: "Start a Project", href: "/contact" };

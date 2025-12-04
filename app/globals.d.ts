declare module "*.css";

declare global {
  interface Window {
    fbq: any;
    _fbq: any;
  }

  namespace JSX {
    interface IntrinsicElements {
      's-app-nav': any;
      's-badge': any;
      's-box': any;
      's-button': any;
      's-card': any;
      's-heading': any;
      's-link': any;
      's-list-item': any;
      's-page': any;
      's-paragraph': any;
      's-section': any;
      's-stack': any;
      's-text': any;
      's-text-field': any;
      's-unordered-list': any;
    }
  }
}
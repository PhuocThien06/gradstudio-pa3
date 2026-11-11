# GradStudio prototype rules

- Stack: three standalone static HTML pages and one local plain CSS file. No JavaScript framework, build step, CDN, external font, or new dependency.
- Keep the GradStudio flow in this order: services and chat (`index.html`), advice and schedule clash handling (`advice.html`), appointment review and deposit (`review.html`).
- Use relative file links for navigation, including back links. No `href="#"` or button-based navigation.
- Put visible content in HTML so each page works with JavaScript disabled and without a network connection.
- Use semantic `header`, `nav`, `main`, `footer`; one `h1` per page; ordered heading levels; visible labels for inputs; real `button` elements for actions and `a` elements for navigation; alt text for meaningful images.
- Design mobile first. Check every page at 360, 768, and 1280 px. Never use fixed widths that force horizontal scrolling; long Vietnamese names and titles must wrap. Use a single CSS spacing scale and breakpoints at 48rem and 72rem.
- Standalone links and buttons must be at least 44 px tall at 360 px. Body text must be at least 16 px with at least 4.5:1 contrast. Do not use `!important`.
- Keep the prototype honest: show realistic sample data and state clearly when payment or backend operations are only a prototype. Do not imply a real transaction occurred.
- Verify all nine page-width combinations with JavaScript disabled, check overflow and clipped content, and save full-page screenshots. Validate each HTML file with the W3C Nu validator and save results under `checks/`.

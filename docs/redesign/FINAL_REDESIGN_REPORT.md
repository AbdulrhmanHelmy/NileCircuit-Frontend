# NileCircuit 2.0

[Visual comparisons, bilingual screen captures and four motion recordings](visuals/README.md)

The visual pass adds a layered headphone campaign, an editorial computer scene, bilingual browsing and search, gallery and purchase interaction, and new account, checkout and operations layouts. Generated campaign artwork stays local. SKU images come from the catalog. No backend or hosted media changes.

The local production build used the populated catalog. There were 41 passing unit tests and 15 passing Chrome tests. Chromium, Firefox and WebKit rendered the storefront in both languages. All 104 cross-browser layout samples and 126 additional Chrome samples had zero document overflow. The production smoke test checked SSR product content, metadata, keyboard search and gallery input, filtering, and signed-out protection. Guest admin reads returned 401 and account, cart and checkout returned redirects. The route runner reported no uncaught page errors. Chrome reported a skipped native view transition during the public motion recording. Navigation completed.

Mobile Lighthouse on the local Arabic production homepage scored 89 and 82 for performance with LCP of 3.4 seconds and CLS of zero in both runs. Accessibility, best practices and SEO scored 100 on each run. Root-document responses took 1.79 and 2.18 seconds. The performance target remains open.

The isolated component preview supplied synthetic customer and operations data. The protected Spring and mail launch was blocked by automatic approval review. Authenticated customer and admin actions, checkout and mail delivery remain release gates. Follow the [isolated environment instructions](../deployment/ENVIRONMENT_VARIABLES.md) and run the customer and administrator suites against separate disposable loopback environments. Keep production writes disabled. Deployment, CI and post-deploy checks remain pending.

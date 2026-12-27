## Local production build, Arabic homepage

Lighthouse mobile on /ar with the populated API, default simulated throttling and local Chrome. These measurements include the public page, customer scripts and animation. They describe a single machine, not field performance.

| Run                                           | Performance | Accessibility | Best practices | SEO |
| --------------------------------------------- | ----------: | ------------: | -------------: | --: |
| Initial                                       |          95 |            96 |            100 | 100 |
| During concurrent browser checks              |          74 |           100 |            100 | 100 |
| Older running server after rebuilding assets  |          97 |            96 |             92 | 100 |
| Final isolated run on fresh production server |          96 |           100 |            100 | 100 |

The older process referenced missing hashed chunks. Its report is invalid for release measurement. Restarting the production server against the matching build removed those console errors. The concurrent run recorded 790 ms blocking time. The final run recorded 80 ms total blocking time, 2.4 s LCP and zero cumulative layout shift. No equivalent deployed or authenticated performance measurements are available.

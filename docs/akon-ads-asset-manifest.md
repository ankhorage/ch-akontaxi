# Akon Taxi Ads asset audit

This is a repository-bound inspection of the exact assets available at the time of the high-intent
Search preparation. It is not a claim about files held in Google Ads, a media library, or an
unprovided source archive.

## Visual contact sheet

![Available vehicle photography](./akon-ads-asset-contact-sheet.png)

![Circular-mask logo checks](./akon-ads-logo-mask-check.svg)

## Pixel manifest

| Repository file                            | Actual pixels / format    | Visual content                                      | Ads assessment                                                                                                                                     |
| ------------------------------------------ | ------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `public/images/hero-desktop-approved.webp` | 1280 × 720 WebP, 16:9     | White VW Touran on a real Wetzikon street at sunset | Genuine vehicle image; suitable as a landscape source only after an approved 1200 × 628 recomposition. Do not force-crop the checked-in rendition. |
| `public/images/hero-mobile-approved.webp`  | 720 × 1280 WebP, 9:16     | Same vehicle/street scene, portrait composition     | Genuine vehicle image; not a square asset and should be recomposed from its original portrait source, not enlarged or arbitrarily cropped.         |
| `public/images/vehicle.webp`               | 900 × 600 WebP, 3:2       | White VW Touran at a covered petrol station         | Genuine vehicle image; neither a 1200 × 628 landscape nor a 1200 × 1200 square.                                                                    |
| `public/brand/akon-mark-dark.svg`          | Vector, 120 × 100 viewBox | White AKON mark with yellow road line               | Correct on a dark circular background; no raster distortion or extra overlay.                                                                      |
| `public/brand/akon-mark-light.svg`         | Vector, 120 × 100 viewBox | Dark AKON mark with yellow road line                | Correct on a light circular background; no raster distortion or extra overlay.                                                                     |

## Missing inputs — do not substitute

- No 1200 × 1200 square photo, 1200 × 628 landscape photo, or 1200 × 1200 square business-logo export exists in this repository.
- No 960 × 504 or 960 × 960 passenger-boarding or luggage-service derivative exists in this repository or in any reachable Git history.
- The original portrait files required to safely evaluate square/landscape recompositions are not present. The checked-in WebP images are delivery derivatives, not sufficient evidence for alternate framing.
- No original Google Ads image download/export was provided, so a pixel-for-pixel comparison against Google Ads crops cannot be completed.

Keep the current real vehicle imagery unchanged. Request the original portrait files and a Google Ads asset export before generating or uploading new ad crops. Do not add text or logo overlays, generate replacement imagery, stretch files, or manufacture asset-count coverage.

# Screenshots for the landing page

Drop JPEGs here with exactly these names. `index.html` shows the "On every screen you cook with"
section as soon as at least one of them exists, and leaves out the ones that are missing — no HTML
edit needed.

| File | Screen |
|---|---|
| `01-cook.jpg` | Cooking, free mode: total, time since notch, bar of stages, Notch button |
| `02-review.jpg` | Review: named stages, photos pinned to moments, comment |
| `03-recipe.jpg` | Recipe page: stages from the reference cook, list of cooks |
| `04-plan.jpg` | Cook from recipe: plan line and countdown |
| `05-variation.jpg` | Variation: new stage lengths beside the recipe |
| `06-watch.jpg` | Apple Watch: recipe countdown on the ring |
| `07-ipad.jpg` | iPad on the stand |
| `08-lock-screen.jpg` | Lock Screen Live Activity |

Take them from the app repo's canonical set (`screenshots/appstore/iphone-6.9/` etc.) and shrink:

```sh
sips -Z 1800 -s format jpeg -s formatOptions 85 in.png --out shots/01-cook.jpg
```

Not smaller than ~1600 px on the long side — smaller images look soft on Retina screens.
To change captions or order, edit the `#screens` section in `index.html`.

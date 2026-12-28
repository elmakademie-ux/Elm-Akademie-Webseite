# Design system

Run the app and open `/design-system` to see every component. Values are in `src/theme`.

## Colours

| Token        | Value     | Use                                    |
| ------------ | --------- | -------------------------------------- |
| `primary`    | `#7C39E8` | Main actions, selected items, progress |
| `secondary`  | `#A855F7` | Light end of the gradient              |
| `accent`     | `#F5C542` | One highlight per view, never as text  |
| `surface`    | `#FFFFFF` | Cards, navigation                      |
| `background` | `#F7F5FC` | Page background                        |
| `text`       | `#20202A` | Text                                   |

Added to the brief: `primaryPressed` `#5B21B6`, `primaryTint` `#EFE7FD`, `textMuted` `#625F73`, `border` `#E4DFF0`, `danger` `#B42318`.

White text on `#A855F7` is too low in contrast for small sizes. Put text on the `primary` side of the gradient, and use the gradient at most once per page. Tests check the text pairs against WCAG AA.

## Type

Lexend, in three weights. Always use `AppText` with a variant: `title`, `heading`, `subheading`, `body`, `label`, `small`, `caption`. Set `headingLevel` on headings for screen readers.

## Layout

| Size       | Width       | Navigation  |
| ---------- | ----------- | ----------- |
| `compact`  | below 768   | Bottom bar  |
| `medium`   | 768 to 1099 | Narrow rail |
| `expanded` | 1100 and up | Sidebar     |

## Components

| Component                                            | Notes                                                                 |
| ---------------------------------------------------- | --------------------------------------------------------------------- |
| `Button`                                             | `primary`, `secondary`, `ghost`, `onBrand`; takes `onPress` or `href` |
| `Card`                                               | `surface` or `brand`; clickable with `href`                           |
| `Input`                                              | Always has a label; `hint` and `error`                                |
| `PasswordInput`                                      | `Input` with a button that shows the password                         |
| `ChoiceGroup`                                        | One or several choices, as a list or as chips                         |
| `Notice`                                             | Message about a whole form or page: `info` or `error`                 |
| `Header`                                             | Page title, optional back button                                      |
| `ProgressBar`                                        | `value` from 0 to 1, or `null` for no data                            |
| `Navigation`                                         | Main navigation for all sizes                                         |
| `Screen`, `Grid`                                     | Page frame and columns                                                |
| `ComingSoon`, `Badge`, `Icon`, `IconTile`, `AppText` | Supporting parts                                                      |

## Logo

`BrandMark`, `assets/brand/mark.svg` and the files in `assets/images` are placeholders until the official logo is added.

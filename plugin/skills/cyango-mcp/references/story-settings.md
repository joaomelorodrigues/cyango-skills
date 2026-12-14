# Story settings

`update_story_settings` writes the open story's `settings` (`IStorySettings`). Read the current values with `get_story_state` first.

The editor writes the batch like the Story Settings panel does. Undo, autosave and version history work as for a change in the UI. Saving is still manual: tell the user to save, or let autosave run.

## Rules

1. **Send one batch.** Put every settings change for one task in one `updates` array. The editor applies the updates in order.
2. **All or nothing.** If one update is not valid, the editor writes nothing. The error lists every issue with its `index`.
3. **Paths are relative to `settings`.** `defaultLanguage` and `settings.defaultLanguage` are the same path.
4. **Change the language pair together.** `defaultLanguage` must be in `availableLanguages` after the batch. To change both, send both in one call.
5. **Never send `compiledCode`.** The editor compiles code on save. A value that contains `compiledCode` is refused.
6. **`null` on an `options` path removes the key**, so the player default applies again. Root settings do not take `null`.

## Paths

| Path | Value |
|------|-------|
| `branding` | `true` or `false` |
| `defaultLanguage` | One language code |
| `availableLanguages` | Non-empty array of language codes, no duplicates |
| `themeType` | `Basic`, `Vertical`, `Route`, `Blank`, `Custom` |
| `allowedOrigins` | Array of URLs or hostnames, for example `app.example.com`. Cyango domains are always allowed |
| `tags` | Array of `{ name, color, textColor? }`, unique names |
| `customHeadCode`, `customFooterCode` | `{ "code": "..." }` only |
| `options.<flag>` | `true` or `false`. Flags: `hideFullscreen`, `hideEnterVR`, `hideEnterAR`, `hideShare`, `hideLike`, `hideJoysticks`, `hideQuality`, `hideLanguage`, `hidePlay`, `hideMute`, `hideNext`, `hidePrevious`, `hideLogoOnLoading`, `hideVRControllers`, `hideVRHands`, `xrSimulatorEnabled`, `openEcommerceOnStart` |
| `options.mainButtonIcon` | Icon name or asset element id |
| `options.mainButtonBgColor`, `options.mainButtonTextColor`, `options.themeButtonBgColor`, `options.themeIconColor` | Color string, for example `#1E1E1E` |
| `options.mainButtonText` | `{ "<language>": "text" }` |
| `options.mainButtonText.<language>` | Text for one language |
| `options.mainButtonVisibility` | Visibility object (`hiddenTotally`, `hiddenInVR`, ..., `hiddenInLanguages`) |
| `options.mainButtonVisibility.<flag>` | One visibility flag |
| `options.mainButtonActions`, `options.previousSceneButtonActions`, `options.nextSceneButtonActions` | Full action array. Each action needs a unique `id` and a valid `type`. See [actions.md](actions/actions.md) |
| `options.customCodePrefabIds` | Array of workspace prefab ids. The editor copies each prefab into the story |

Language codes: `pt-PT`, `pt-BR`, `en-US`, `es`, `fr`, `de`, `el`, `da`, `hi`, `it`, `ja`, `ko`, `nl`, `pl`, `ru`, `sv`, `tr`, `zh`. Use the hyphen form (`en-US`, not `en_US`).

Other paths are refused, for example `panoTour` (xr/panoconnect owns it) or a whole `options` object.

## Languages

The player opens the story in `defaultLanguage`. Much of the player reads text for the active language only, with no fallback. When you add a language, write the text for it too: scene `title.<language>`, GUI `text.<language>` in each slot, `options.mainButtonText.<language>`. Changing `defaultLanguage` does not move or copy text.

## Tags

Scenes and entities keep their own copy of each tag. The Story Settings > Tags panel updates every copy when a tag changes. This tool does not. So a `tags` write must keep every tag that a scene or entity uses, with the same `name`, `color` and `textColor`. You can add new tags and remove or change unused ones. To rename or recolor a tag in use, ask the user to do it in Story Settings > Tags.

## Examples

Portuguese first, with Spanish and English:

```json
{
  "updates": [
    { "propertyPath": "availableLanguages", "value": ["pt-PT", "es", "en-US"] },
    { "propertyPath": "defaultLanguage", "value": "pt-PT" }
  ]
}
```

Player buttons and Head code:

```json
{
  "updates": [
    { "propertyPath": "options.hideShare", "value": true },
    { "propertyPath": "options.hideLanguage", "value": false },
    { "propertyPath": "options.themeIconColor", "value": null },
    { "propertyPath": "customHeadCode", "value": { "code": "console.log('head init');" } }
  ]
}
```

## Result

On success, `data.updated` lists each path with the value now in the store. On failure, `data.issues` lists `{ index, propertyPath, error }`. Fix every issue and send the whole batch again.
